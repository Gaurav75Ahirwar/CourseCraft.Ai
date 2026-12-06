const { Type } = require("@google/genai");
const { generateWithRetry } = require("./geminiService");

const TTS_MODELS = (process.env.GEMINI_TTS_MODELS || "gemini-3.8-flash-tts")
    .split(",")
    .map((m) => m.trim())
    .filter(Boolean);

const VOICE = process.env.TTS_VOICE || "Kore";

const GROUP_CHARS = 900; // size of one audio part (source text)
const MIN_GROUP = 250; // tiny sections are merged into the next one

const cleanText = (text) =>
    String(text)
        .replace(/[*_`#>]+/g, "")
        .replace(/\s+/g, " ")
        .trim();

// Splits a lesson into parts to read aloud: title, headings and paragraphs only
// (code, videos and quizzes are skipped)
function buildSegments(title, content) {
    const groups = [];
    let current = `${cleanText(title)}.`;

    const flush = () => {
        if (current.trim()) groups.push(current.trim());
        current = "";
    };

    content.forEach((block, i) => {
        if (block.type === "heading") {
            if (i === 0) return; // repeats the lesson title
            if (current.length >= MIN_GROUP) flush();
            current += `${current ? " " : ""}${cleanText(block.text)}.`;
        } else if (block.type === "paragraph") {
            const text = cleanText(block.text);
            if (current && current.length + text.length > GROUP_CHARS) flush();
            current += `${current ? " " : ""}${text}`;
        }
    });

    flush();
    return groups;
}

const scriptSchema = {
    type: Type.OBJECT,
    properties: {
        parts: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    index: { type: Type.INTEGER },
                    text: { type: Type.STRING }
                },
                required: ["index", "text"]
            }
        }
    },
    required: ["parts"]
};

// Rewrites each passage as spoken Hinglish; falls back to the original text if one is missing
async function translateToHinglish(groups) {
    const prompt = `
Rewrite each numbered passage below in natural spoken Hinglish, as a friendly teacher explaining to a student.

Rules:
1. Hinglish means Hindi written in the Roman (English) alphabet, mixed with English technical words, the way Indian students speak.
2. Keep every fact and example. Do not add or drop information.
3. Keep technical terms, names and numbers in English (for example "variable", "function", "Python").
4. Write plain spoken text: no markdown, no bullet points, no symbols such as * # and no code. If a symbol or operator matters, say it in words.
5. Return exactly ${groups.length} items, one for each passage, with the same index.

Passages:
${groups.map((g, i) => `[${i}] ${g}`).join("\n\n")}
`;

    const response = await generateWithRetry({
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: scriptSchema
        }
    });

    const { parts } = JSON.parse(response.text);
    const byIndex = new Map(parts.map((p) => [p.index, p.text]));

    return groups.map((original, i) => (byIndex.get(i) || "").trim() || original);
}

// Gemini returns raw 16-bit PCM; browsers need a WAV header around it
function pcmToWav(pcm, sampleRate = 24000, channels = 1, bits = 16) {
    const header = Buffer.alloc(44);
    header.write("RIFF", 0);
    header.writeUInt32LE(36 + pcm.length, 4);
    header.write("WAVE", 8);
    header.write("fmt ", 12);
    header.writeUInt32LE(16, 16);
    header.writeUInt16LE(1, 20); // PCM
    header.writeUInt16LE(channels, 22);
    header.writeUInt32LE(sampleRate, 24);
    header.writeUInt32LE((sampleRate * channels * bits) / 8, 28);
    header.writeUInt16LE((channels * bits) / 8, 32);
    header.writeUInt16LE(bits, 34);
    header.write("data", 36);
    header.writeUInt32LE(pcm.length, 40);
    return Buffer.concat([header, pcm]);
}

// Turns text into a WAV buffer, trying each speech model in turn
async function synthesize(text) {
    const response = await generateWithRetry(
        {
            contents: text,
            config: {
                responseModalities: ["AUDIO"],
                speechConfig: {
                    voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICE } }
                }
            }
        },
        { models: TTS_MODELS, retries: 1, anyError: true }
    );

    const inline = response.candidates?.[0]?.content?.parts?.find(
        (p) => p.inlineData
    )?.inlineData;

    if (!inline?.data) throw new Error("The speech model returned no audio");

    const rate = Number(/rate=(\d+)/.exec(inline.mimeType || "")?.[1]) || 24000;
    return pcmToWav(Buffer.from(inline.data, "base64"), rate);
}

module.exports = { buildSegments, translateToHinglish, synthesize };