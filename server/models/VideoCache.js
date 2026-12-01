const mongoose = require("mongoose");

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

module.exports = mongoose.model("VideoCache", videoCacheSchema);