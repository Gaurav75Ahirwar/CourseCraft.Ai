const express = require("express");
const router = express.Router();

const { getMe, setUsername } = require("../controllers/userController");
const { requireAuth } = require("../middlewares/auth");

router.use(requireAuth);

router.get("/", getMe);
router.put("/", setUsername);

module.exports = router;