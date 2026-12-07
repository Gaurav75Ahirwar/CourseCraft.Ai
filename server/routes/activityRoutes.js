const express = require("express");
const router = express.Router();

const { getActivity } = require("../controllers/activityController");
const { requireAuth } = require("../middlewares/auth");

router.use(requireAuth);

router.get("/", getActivity);

module.exports = router;