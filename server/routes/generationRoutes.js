const express = require("express");
const router = express.Router();

const {
    planMessage,
    answerQuestion,
    generateCourse,
    generateLesson,
} = require("../controllers/generationController");
const { requireAuth } = require("../middlewares/auth");
const { ownsLesson } = require("../middlewares/ownership");

router.use(requireAuth);

router.post("/plan", planMessage);
router.post("/answer", answerQuestion);
router.post("/course", generateCourse);
router.post("/lessons/:id", ownsLesson, generateLesson);

module.exports = router;