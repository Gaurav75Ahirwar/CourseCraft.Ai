const decode = (text = "") =>
    text
        .replace(/&amp;/g, "&")
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">");

// What the app tells the user for each kind of failure
const FAILURES = {
    quota: {
        status: 429,
        message:
            "The daily video search limit has been reached, so videos can't be loaded right now."
    },
    config: {
        status: 503,
        message: "Video search isn't set up correctly on the server."
    },
    unavailable: {
        status: 503,
        message: "YouTube is temporarily unavailable. Please try again in a moment."
    },
    error: {
        status: 502,
        message: "Video search failed unexpectedly."
    }
};

class YouTubeError extends Error {
    constructor(code) {
        super(FAILURES[code].message);
        this.name = "YouTubeError";
        this.code = code;
        this.status = FAILURES[code].status;
    }
}

const QUOTA_REASONS = new Set([
    "quotaExceeded",
    "dailyLimitExceeded",
    "rateLimitExceeded",
    "userRateLimitExceeded"
]);

// After the quota runs out, stop calling YouTube for a while instead of failing every request
const QUOTA_PAUSE_MS = 60 * 60 * 1000;
let quotaPausedUntil = 0;

function classify(status, body) {
    const reason = body?.error?.errors?.[0]?.reason;
    const apiStatus = body?.error?.status;

    if (
        QUOTA_REASONS.has(reason) ||
        apiStatus === "RESOURCE_EXHAUSTED" ||
        status === 429
    ) {
        return "quota";
    }
    if (status >= 500) return "unavailable";
    if ([400, 401, 403, 404].includes(status)) return "config";
    return "error";
}

// Returns { videoId, title, channel } for the best embeddable match, or null
async function searchYouTube(query, extra = {}) {
    if (Date.now() < quotaPausedUntil) throw new YouTubeError("quota");

    const params = new URLSearchParams({
        part: "snippet",
        q: query,
        type: "video",
        videoEmbeddable: "true",
        safeSearch: "strict",
        maxResults: "1",
        key: process.env.YOUTUBE_API_KEY,
        ...extra
    });

    let response;
    try {
        response = await fetch(
            `https://www.googleapis.com/youtube/v3/search?${params}`
        );
    } catch (err) {
        console.error("YouTube API unreachable:", err.message);
        throw new YouTubeError("unavailable");
    }

    if (!response.ok) {
        const body = await response.json().catch(() => null);
        const code = classify(response.status, body);

        console.error(
            `YouTube API ${response.status} (${code}):`,
            body?.error?.message ?? "no details"
        );

        if (code === "quota") quotaPausedUntil = Date.now() + QUOTA_PAUSE_MS;
        throw new YouTubeError(code);
    }

    const data = await response.json();
    const item = data.items?.[0];
    const videoId = item?.id?.videoId;

    if (!videoId || !/^[\w-]{11}$/.test(videoId)) return null;

    return {
        videoId,
        title: decode(item.snippet.title),
        channel: decode(item.snippet.channelTitle)
    };
}

module.exports = { searchYouTube, YouTubeError };