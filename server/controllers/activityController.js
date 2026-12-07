const Course = require("../models/Course");
const Module = require("../models/Module");
const Lesson = require("../models/Lesson");

// GET /api/activity: every lesson the user has marked as read, newest first
const getActivity = async (req, res, next) => {
    try {
        const courses = await Course.find({ creator: req.user.sub })
            .select("title modules")
            .lean();

        if (courses.length === 0) return res.status(200).json([]);

        const modules = await Module.find({
            course: { $in: courses.map((c) => c._id) }
        })
            .select("course lessons")
            .lean();

        const lessons = await Lesson.find({
            module: { $in: modules.map((m) => m._id) },
            status: "done",
            completedAt: { $ne: null }
        })
            .select("title module completedAt")
            .sort({ completedAt: -1 })
            .limit(1000)
            .lean();

        const courseById = new Map(courses.map((c) => [String(c._id), c]));
        const moduleById = new Map(modules.map((m) => [String(m._id), m]));

        const items = lessons
            .map((lesson) => {
                const mod = moduleById.get(String(lesson.module));
                const course = mod && courseById.get(String(mod.course));
                if (!course) return null;

                return {
                    id: lesson._id,
                    title: lesson.title,
                    completedAt: lesson.completedAt,
                    courseId: course._id,
                    courseTitle: course.title,
                    moduleIndex: course.modules.findIndex(
                        (id) => String(id) === String(mod._id)
                    ),
                    lessonIndex: mod.lessons.findIndex(
                        (id) => String(id) === String(lesson._id)
                    )
                };
            })
            .filter(
                (item) => item && item.moduleIndex >= 0 && item.lessonIndex >= 0
            );

        res.status(200).json(items);
    } catch (err) {
        next(err);
    }
};

module.exports = { getActivity };