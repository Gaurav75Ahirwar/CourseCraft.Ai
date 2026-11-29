const Course = require("../models/Course");
const Lesson = require("../models/Lesson");
const {
    createPlanningState,
    getMissingFields,
    getNextQuestion,
    submitAnswer,
    processPlanningMessage
} = require("../services/planningService");
const {
    generateCourseOutline,
    generateLessonContent
} = require("../services/geminiService");
const { saveOutline } = require("../services/courseBuilder");

// Fill in any missing parts of a client-supplied planning state
function normalizeState(state) {
    const base = createPlanningState();
    const given = state && typeof state === "object" ? state : {};
    return {
        ...base,
        ...given,
        preferences: { ...base.preferences, ...(given.preferences || {}) }
    };
}

const withReady = state => {
    const nextQuestion = getNextQuestion(state);
    return { planningState: state, nextQuestion, ready: nextQuestion === null };
};

// POST /api/generate/plan  { message, planningState? }
const planMessage = async (req, res) => {
    const { message, planningState } = req.body;

    if (typeof message !== "string" || !message.trim()) {
        return res.status(400).json({ message: "Message must be a non-empty string" });
    }

    try {
        const result = await processPlanningMessage(
            normalizeState(planningState),
            message
        );
        res.status(200).json(withReady(result.planningState));
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to process message" });
    }
};

// POST /api/generate/answer  { planningState, field, answer }
const answerQuestion = (req, res) => {
    try {
        const { planningState, field, answer } = req.body;
        const updated = submitAnswer(normalizeState(planningState), field, answer);
        res.status(200).json(withReady(updated));
    } catch (err) {
        res.status(400).json({ message: err.message });
    }
};

// POST /api/generate/course  { planningState }
const generateCourse = async (req, res) => {
    try {
        const state = normalizeState(req.body.planningState);
        const missing = getMissingFields(state);

        if (missing.length > 0) {
            return res.status(400).json({
                message: "Missing required planning fields",
                missing
            });
        }

        const outline = await generateCourseOutline(state);

        // TODO: replace "anonymous" with req.user.sub after Auth0
        const creator = req.user?.sub || "anonymous";
        const saved = await saveOutline(outline, state, creator);

        const course = await Course.findById(saved._id).populate({
            path: "modules",
            populate: { path: "lessons", select: "title isEnriched" }
        });

        res.status(201).json({ course });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to generate course" });
    }
};

const inFlight = new Map(); // lessonId -> Promise, so duplicate requests share one generation

async function loadOrGenerateLesson(lessonId) {
    const lesson = await Lesson.findById(lessonId).populate({
        path: "module",
        populate: { path: "course" }
    });

    if (!lesson) return null;
    if (lesson.isEnriched) return Lesson.findById(lesson._id);

    const moduleDoc = lesson.module;
    const course = moduleDoc.course;

    const siblings = await Lesson.find({
        module: moduleDoc._id,
        _id: { $ne: lesson._id }
    }).select("title");

    const generated = await generateLessonContent(
        normalizeState(course.planningState),
        {
            courseTitle: course.title,
            moduleTitle: moduleDoc.title,
            lessonTitle: lesson.title,
            siblingTitles: siblings.map(s => s.title)
        }
    );

    return Lesson.findByIdAndUpdate(
        lesson._id,
        {
            $set: {
                content: generated.content,
                objectives: generated.objectives,
                keyTopics: generated.keyTopics,
                suggestedReadings: generated.suggestedReadings,
                isEnriched: true
            }
        },
        { new: true }
    );
}

// POST /api/generate/lessons/:id  (generates content on first open, then reuses it)
const generateLesson = async (req, res) => {
    const id = req.params.id;

    try {
        if (!inFlight.has(id)) {
            inFlight.set(
                id,
                loadOrGenerateLesson(id).finally(() => inFlight.delete(id))
            );
        }

        const lesson = await inFlight.get(id);

        if (!lesson) {
            return res.status(404).json({ message: "Lesson not found" });
        }

        res.status(200).json(lesson);
    } catch (err) {
        if (err.name === "CastError") {
            return res.status(400).json({ message: "Invalid lesson ID" });
        }
        console.error(err);
        res.status(500).json({ message: "Failed to generate lesson" });
    }
};

module.exports = { planMessage, answerQuestion, generateCourse, generateLesson };