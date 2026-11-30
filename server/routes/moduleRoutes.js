const express = require("express");
const router = express.Router();

const {
    createModule,
    getModuleById,
    updateModule,
    deleteModule,
} = require("../controllers/moduleController");
const { requireAuth } = require("../middlewares/auth");
const { ownsModule, ownsCourseInBody } = require("../middlewares/ownership");

router.use(requireAuth);

router.post("/", ownsCourseInBody, createModule);
router.get("/:id", ownsModule, getModuleById);
router.patch("/:id", ownsModule, updateModule);
router.delete("/:id", ownsModule, deleteModule);

module.exports = router;