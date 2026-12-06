const mongoose = require("mongoose");

const lessonSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
            minLength: [1, "Lesson title cannot be empty"]
        },
        content: {
            type: [mongoose.Schema.Types.Mixed],
            default: []
        },
        objectives: [String],
        keyTopics: [String],
        suggestedReadings: [String],
        hinglish: {
            type: [String],
            default: []
        },
        isEnriched: {
            type: Boolean,
            default: false
        },
        status: {
            type: String,
            enum: ["not_started", "reading", "done"],
            default: "not_started"
        },
        completedAt: {
            type: Date,
            default: null
        },
        module: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Module",
            required: true
        }
    },
    { timestamps: true }
);

module.exports = mongoose.model("Lesson", lessonSchema);