const express = require("express");
const router = express.Router();

const {
    createCourse,
    getAllCourses,
    getCourseById,
    updateCourse,
    deleteCourse,
} = require("../controllers/courseController");
const { requireAuth } = require("../middlewares/auth");
const { ownsCourse } = require("../middlewares/ownership");

router.use(requireAuth);

router.post("/", createCourse);
router.get("/", getAllCourses);
router.get("/:id", ownsCourse, getCourseById);
router.patch("/:id", ownsCourse, updateCourse);
router.delete("/:id", ownsCourse, deleteCourse);

module.exports = router;