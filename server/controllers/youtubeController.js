const VideoCache = require("../models/VideoCache");
const { searchYouTube } = require("../services/youtubeService");

// GET /api/youtube?query=...
const getVideo = async (req, res, next) => {
    const query =
        typeof req.query.query === "string"
            ? req.query.query.trim().slice(0, 200)
            : "";

    if (!query) {
        return res.status(400).json({ message: "Query is required" });
    }

    if (!process.env.YOUTUBE_API_KEY) {
        return res.status(503).json({ message: "Video search is not configured" });
    }

    const key = query.toLowerCase();

    try {
        const cached = await VideoCache.findOne({ query: key });
        if (cached) {
            return res.status(200).json({
                videoId: cached.videoId,
                title: cached.title,
                channel: cached.channel
            });
        }

        // Prefer medium-length videos (4 to 20 minutes); fall back to any length
        const video =
            (await searchYouTube(query, { videoDuration: "medium" })) ??
            (await searchYouTube(query));

        if (!video) {
            return res.status(404).json({ message: "No video found" });
        }

        await VideoCache.updateOne(
            { query: key },
            { $set: video },
            { upsert: true }
        );

        res.status(200).json(video);
    } catch (err) {
        next(err);
    }
};

module.exports = { getVideo };