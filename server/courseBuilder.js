const Course = require("../models/Course");
const Module = require("../models/Module");
const Lesson = require("../models/Lesson");

// Saves an AI outline as Course -> Modules -> Lessons (lessons start empty)
async function saveOutline(outline, planningState, creator) {
    const course = await Course.create({
        title: outline.title,
        description: outline.description,
        tags: outline.tags,
        creator,
        planningState
    });

    try {
        const moduleIds = [];

        for (const m of outline.modules) {
            const moduleDoc = await Module.create({
                title: m.title,
                course: course._id
            });

            const lessons = await Lesson.insertMany(
                m.lessons.map(l => ({ title: l.title, module: moduleDoc._id }))
            );

            moduleDoc.lessons = lessons.map(l => l._id);
            await moduleDoc.save();
            moduleIds.push(moduleDoc._id);
        }

        course.modules = moduleIds;
        await course.save();
        return course;
    } catch (err) {
        // Roll back partial data so no half-built course is left behind
        const modules = await Module.find({ course: course._id }).select("_id");
        await Lesson.deleteMany({ module: { $in: modules.map(m => m._id) } });
        await Module.deleteMany({ course: course._id });
        await Course.findByIdAndDelete(course._id);
        throw err;
    }
}

module.exports = { saveOutline };