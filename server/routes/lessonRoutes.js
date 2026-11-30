const express = require("express");
const router = express.Router();

const {
    createLesson,
    getLessonById,
    updateLesson,
    deleteLesson,
} = require("../controllers/lessonController");
const { requireAuth } = require("../middlewares/auth");
const { ownsLesson, ownsModuleInBody } = require("../middlewares/ownership");

router.use(requireAuth);

router.post("/", ownsModuleInBody, createLesson);
router.get("/:id", ownsLesson, getLessonById);
router.patch("/:id", ownsLesson, updateLesson);
router.delete("/:id", ownsLesson, deleteLesson);

module.exports = router;