const express = require("express");
const router = express.Router();

const {
    getLessonScript,
    getPartAudio
} = require("../controllers/audioController");
const { requireAuth } = require("../middlewares/auth");
const { ownsLesson } = require("../middlewares/ownership");

router.use(requireAuth);

router.post("/lessons/:id/script", ownsLesson, getLessonScript);
router.get("/lessons/:id/parts/:index", ownsLesson, getPartAudio);

module.exports = router;