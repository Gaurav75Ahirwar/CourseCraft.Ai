const Course = require("../models/Course");
const Module = require("../models/Module");
const Lesson = require("../models/Lesson");

const notFound = (res, what) =>
    res.status(404).json({ message: `${what} not found` });

// Turns malformed ids into a 400 and passes anything else to the error handler
const guard = (check) => async (req, res, next) => {
    try {
        await check(req, res, next);
    } catch (err) {
        if (err.name === "CastError") {
            return res.status(400).json({ message: "Invalid ID" });
        }
        next(err);
    }
};

const courseOwned = (courseId, sub) =>
    Course.exists({ _id: courseId, creator: sub });

const moduleOwned = async (moduleId, sub) => {
    const mod = await Module.findById(moduleId).select("course");
    return mod ? courseOwned(mod.course, sub) : null;
};

const lessonOwned = async (lessonId, sub) => {
    const lesson = await Lesson.findById(lessonId).select("module");
    return lesson ? moduleOwned(lesson.module, sub) : null;
};

// For routes with /:id
const ownsCourse = guard(async (req, res, next) => {
    if (!(await courseOwned(req.params.id, req.user.sub))) {
        return notFound(res, "Course");
    }
    next();
});

const ownsModule = guard(async (req, res, next) => {
    if (!(await moduleOwned(req.params.id, req.user.sub))) {
        return notFound(res, "Module");
    }
    next();
});

const ownsLesson = guard(async (req, res, next) => {
    if (!(await lessonOwned(req.params.id, req.user.sub))) {
        return notFound(res, "Lesson");
    }
    next();
});

// For create routes that name their parent in the body
const ownsCourseInBody = guard(async (req, res, next) => {
    if (!req.body.course || !(await courseOwned(req.body.course, req.user.sub))) {
        return notFound(res, "Course");
    }
    next();
});

const ownsModuleInBody = guard(async (req, res, next) => {
    if (!req.body.module || !(await moduleOwned(req.body.module, req.user.sub))) {
        return notFound(res, "Module");
    }
    next();
});

module.exports = {
    ownsCourse,
    ownsModule,
    ownsLesson,
    ownsCourseInBody,
    ownsModuleInBody,
};