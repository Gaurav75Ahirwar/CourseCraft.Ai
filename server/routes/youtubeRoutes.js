const express = require("express");
const router = express.Router();

const { getVideo } = require("../controllers/youtubeController");
const { requireAuth } = require("../middlewares/auth");

router.use(requireAuth);

router.get("/", getVideo);

module.exports = router;