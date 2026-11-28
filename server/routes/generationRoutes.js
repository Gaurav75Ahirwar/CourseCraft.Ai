const express = require("express");
const router = express.Router();

const {
    planMessage,
    answerQuestion,
    generateCourse,
    generateLesson
} = require("../controllers/generationController");

router.post("/plan", planMessage);
router.post("/answer", answerQuestion);
router.post("/course", generateCourse);
router.post("/lessons/:id", generateLesson);

module.exports = router;