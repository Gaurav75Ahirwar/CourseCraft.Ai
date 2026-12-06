const Lesson = require("../models/Lesson");
const {
    buildSegments,
    translateToHinglish,
    synthesize
} = require("../services/ttsService");

const MAX_CACHED = 20; // audio parts kept in memory
const audioCache = new Map(); // "lessonId:index" -> Buffer
const inFlight = new Map(); // identical requests share one Gemini call

function shared(key, work) {
    if (!inFlight.has(key)) {
        inFlight.set(key, work().finally(() => inFlight.delete(key)));
    }
    return inFlight.get(key);
}

function remember(key, buffer) {
    audioCache.set(key, buffer);
    if (audioCache.size > MAX_CACHED) {
        audioCache.delete(audioCache.keys().next().value);
    }
}

// The Hinglish script is translated once and saved on the lesson
async function getScript(lesson) {
    if (lesson.hinglish?.length) return lesson.hinglish;

    const groups = buildSegments(lesson.title, lesson.content);
    if (groups.length === 0) return [];

    const parts = await translateToHinglish(groups);
    await Lesson.updateOne({ _id: lesson._id }, { $set: { hinglish: parts } });
    return parts;
}

const unavailable = (res, err, what) => {
    console.error(`${what} failed:`, err?.message ?? err);
    res.status(503).json({
        message:
            "Hinglish audio isn't available right now. Please try again in a moment."
    });
};

// POST /api/audio/lessons/:id/script
const getLessonScript = async (req, res) => {
    try {
        const lesson = await Lesson.findById(req.params.id);

        if (!lesson || !lesson.isEnriched) {
            return res
                .status(409)
                .json({ message: "Open the lesson first, then listen to it." });
        }

        const parts = await shared(`script:${lesson._id}`, () => getScript(lesson));

        if (parts.length === 0) {
            return res
                .status(422)
                .json({ message: "This lesson has no text to read aloud." });
        }

        res.status(200).json({ parts });
    } catch (err) {
        unavailable(res, err, "Hinglish translation");
    }
};

// GET /api/audio/lessons/:id/parts/:index
const getPartAudio = async (req, res) => {
    try {
        const index = Number.parseInt(req.params.index, 10);
        const lesson = await Lesson.findById(req.params.id).select("hinglish");

        if (
            !lesson?.hinglish?.length ||
            !Number.isInteger(index) ||
            index < 0 ||
            index >= lesson.hinglish.length
        ) {
            return res.status(404).json({ message: "Audio part not found" });
        }

        const key = `${lesson._id}:${index}`;
        let wav = audioCache.get(key);

        if (!wav) {
            wav = await shared(key, () => synthesize(lesson.hinglish[index]));
            remember(key, wav);
        }

        res.set({
            "Content-Type": "audio/wav",
            "Cache-Control": "private, max-age=3600"
        });
        res.send(wav);
    } catch (err) {
        unavailable(res, err, "Speech generation");
    }
};

module.exports = { getLessonScript, getPartAudio };