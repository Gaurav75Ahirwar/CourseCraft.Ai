const decode = (text = "") =>
    text
        .replace(/&amp;/g, "&")
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">");

// Returns { videoId, title, channel } for the best embeddable match, or null
async function searchYouTube(query, extra = {}) {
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

    const response = await fetch(
        `https://www.googleapis.com/youtube/v3/search?${params}`
    );

    if (!response.ok) {
        console.error("YouTube API error:", response.status, await response.text());
        const err = new Error("YouTube search failed");
        err.status = 502;
        throw err;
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

module.exports = { searchYouTube };