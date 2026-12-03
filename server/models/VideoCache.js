const mongoose = require("mongoose");

const CACHE_DAYS = 30;

// Remembers which video was picked for a search phrase, so each phrase is searched once
const videoCacheSchema = new mongoose.Schema(
    {
        query: {
            type: String,
            required: true,
            unique: true
        },
        videoId: {
            type: String,
            required: true
        },
        title: String,
        channel: String
    },
    { timestamps: true }
);

// Entries expire, so removed or outdated videos are looked up again
videoCacheSchema.index(
    { createdAt: 1 },
    { expireAfterSeconds: CACHE_DAYS * 24 * 60 * 60 }
);

module.exports = mongoose.model("VideoCache", videoCacheSchema);