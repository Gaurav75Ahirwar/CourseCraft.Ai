const VideoCache = require("../models/VideoCache");
const { searchYouTube, YouTubeError } = require("../services/youtubeService");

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
        return res.status(503).json({
            code: "config",
            message: "Video search isn't set up correctly on the server."
        });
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
            return res.status(404).json({
                code: "not_found",
                message: "No suitable video was found for this topic."
            });
        }

        await VideoCache.updateOne(
            { query: key },
            { $set: video },
            { upsert: true }
        );

        res.status(200).json(video);
    } catch (err) {
        if (err instanceof YouTubeError) {
            return res
                .status(err.status)
                .json({ code: err.code, message: err.message });
        }
        next(err);
    }
};

module.exports = { getVideo };