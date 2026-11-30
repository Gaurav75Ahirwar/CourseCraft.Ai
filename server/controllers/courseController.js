const Course = require("../models/Course");
const Module = require("../models/Module");
const Lesson = require("../models/Lesson");

// Create a Course
const createCourse = async (req, res) => {
    try {
        const { title, description, tags } = req.body;

        const course = await Course.create({ title, description, creator: req.user.sub, tags });

        res.status(201).json({
            message: "Course created successfully",
            course
        });
    } catch (err) {
        if (err.name === "ValidationError") {
            return res.status(400).json({
                message: "Invalid course data",
                errors: Object.values(err.errors).map(
                    (error) => error.message
                )
            });
        }

        res.status(500).json({
            message: "Internal server error"
        });
    }
};

// Get the logged-in user's courses (with lesson counts for progress bars)
const getAllCourses = async (req, res) => {
    try {
        const courses = await Course.find({ creator: req.user.sub })
            .select("title description tags createdAt")
            .sort({ createdAt: -1 })
            .lean();

        const modules = await Module.find({
            course: { $in: courses.map((c) => c._id) }
        })
            .select("course")
            .lean();

        const courseOfModule = new Map(
            modules.map((m) => [String(m._id), String(m.course)])
        );

        const lessons = await Lesson.find({
            module: { $in: modules.map((m) => m._id) }
        })
            .select("module status")
            .lean();

        const totals = new Map();
        for (const lesson of lessons) {
            const courseId = courseOfModule.get(String(lesson.module));
            const t = totals.get(courseId) ?? { total: 0, done: 0 };
            t.total += 1;
            if (lesson.status === "done") t.done += 1;
            totals.set(courseId, t);
        }

        res.status(200).json(
            courses.map((c) => ({
                ...c,
                lessonCount: totals.get(String(c._id))?.total ?? 0,
                doneCount: totals.get(String(c._id))?.done ?? 0
            }))
        );
    } catch (err) {
        res.status(500).json({
            message: "Failed to fetch courses"
        });
    }
};

// Get one Course by ID
const getCourseById = async (req, res) => {
    try {
        const course = await Course.findById(req.params.id).populate({
            path: "modules",
            select: "title lessons",
            populate: { path: "lessons", select: "title isEnriched status" }
        });

        if (!course) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        res.status(200).json(course);
    } catch (err) {
        if (err.name === "CastError") {
            return res.status(400).json({
                message: "Invalid course ID"
            });
        }

        res.status(500).json({
            message: "Internal server error"
        });
    }
};

// Update a Course
const updateCourse = async (req, res) => {
    try {
        const updates = {};

        for (const field of ["title", "description", "tags"]) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "No fields provided for update"
            });
        }

        const course = await Course.findByIdAndUpdate(
            req.params.id,
            { $set: updates },
            { new: true, runValidators: true }
        );

        if (!course) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        res.status(200).json({
            message: "Course updated successfully",
            course
        });
    } catch (err) {
        if (err.name === "CastError") {
            return res.status(400).json({
                message: "Invalid course ID"
            });
        }

        if (err.name === "ValidationError") {
            return res.status(400).json({
                message: "Invalid course data",
                errors: Object.values(err.errors).map(
                    (error) => error.message
                )
            });
        }

        res.status(500).json({
            message: "Internal server error"
        });
    }
};

// Delete a Course
const deleteCourse = async (req, res) => {
    try {
        const course = await Course.findById(req.params.id);

        if (!course) {
            return res.status(404).json({
                message: "Course not found"
            });
        }

        const modules = await Module.find({
            course: course._id
        }).select("_id");

        const moduleIds = modules.map((module) => module._id);

        await Lesson.deleteMany({
            module: { $in: moduleIds }
        });

        await Module.deleteMany({
            course: course._id
        });

        await Course.findByIdAndDelete(course._id);

        res.status(200).json({
            message: "Course deleted successfully",
            courseId: course._id
        });
    } catch (err) {
        if (err.name === "CastError") {
            return res.status(400).json({
                message: "Invalid course ID"
            });
        }

        res.status(500).json({
            message: "Failed to delete course"
        });
    }
};

module.exports = { createCourse, getAllCourses, getCourseById, updateCourse, deleteCourse };