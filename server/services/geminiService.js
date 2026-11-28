const { GoogleGenAI, Type } = require("@google/genai");
const { COURSE_SIZE } = require('./courseSizing');

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

const MODELS = (process.env.GEMINI_MODELS || "gemini-3.8-flash")
  .split(",")
  .map(m => m.trim());

async function generateWithRetry(params, retries = 4) {
  for (const model of MODELS) {
    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        return await ai.models.generateContent({ ...params, model });
      } catch (err) {
        const retryable = [429, 500, 503, 504].includes(err.status);
        if (!retryable) throw err;
        if (attempt === retries) break; // move on to the next model
        await new Promise(r => setTimeout(r, 2000 * 2 ** attempt)); // 2s, 4s, 8s, 16s
      }
    }
  }
  throw new Error("All Gemini models are overloaded. Try again shortly.");
}

const list = items => (items && items.length ? items.join(", ") : "None provided");

const outlineSchema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    description: { type: Type.STRING },
    tags: { type: Type.ARRAY, items: { type: Type.STRING } },
    modules: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          lessons: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: { title: { type: Type.STRING } },
              required: ["title"]
            }
          }
        },
        required: ["title", "lessons"]
      }
    }
  },
  required: ["title", "description", "tags", "modules"]
};

async function generateCourseOutline(state) {
  const { modules, lessonsPerModule } = COURSE_SIZE;

  const prompt = `
Create a course outline for a learner with this profile.

Topic: ${state.topic}
Level: ${state.level}
Language: ${state.language}
Prior knowledge: ${list(state.priorKnowledge)}
Goals: ${list(state.goals)}
Explanation depth: ${state.preferences.depth}
Preferred learning approach: ${list(state.preferences.approach)}

Structure:
- Exactly ${modules} modules, each with exactly ${lessonsPerModule} lessons.
- Provide 3-6 short tags for the course.

Rules:
1. Progress from foundational to advanced concepts, each module building on the previous one.
2. Cover the topic comprehensively, with no important concept skipped.
3. Do not spend lessons on things the learner already knows.
4. Move toward the learner's goals.
5. Lesson titles must be specific and describe what is learned, not generic like "Introduction" or "Overview".
6. Write the course in ${state.language}.
`;

  const response = await generateWithRetry({
    model: "gemini-3.8-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: outlineSchema
    }
  });

  return JSON.parse(response.text);
}

const changesSchema = {
  type: Type.OBJECT,
  properties: {
    add: { type: Type.ARRAY, items: { type: Type.STRING } },
    remove: { type: Type.ARRAY, items: { type: Type.STRING } }
  },
  required: ["add", "remove"]
};

const planningSchema = {
  type: Type.OBJECT,
  properties: {
    topic: { type: Type.STRING, nullable: true },
    level: {
      type: Type.STRING,
      enum: ["Beginner", "Intermediate", "Advanced"],
      nullable: true
    },
    deadline: { type: Type.STRING, nullable: true },
    weeklyTimeAvailability: { type: Type.STRING, nullable: true },
    clearFields: {
      type: Type.ARRAY,
      items: {
        type: Type.STRING,
        enum: ["topic", "level", "deadline", "weeklyTimeAvailability"]
      }
    },
    priorKnowledge: changesSchema,
    goals: changesSchema,
    preferences: {
      type: Type.OBJECT,
      properties: {
        depth: {
          type: Type.STRING,
          enum: ["simple", "balanced", "detailed"],
          nullable: true
        },
        approach: changesSchema
      },
      required: ["depth", "approach"]
    }
  },
  required: [
    "topic", "level", "deadline", "weeklyTimeAvailability",
    "clearFields", "priorKnowledge", "goals", "preferences"
  ]
};

async function extractPlanningInfo(message, currentState = {}) {
  const prompt = `
Extract course-planning changes from the user's message.

Current planning state:
${JSON.stringify(currentState, null, 2)}

User message:
${message}

Rules:

1. For topic, level, deadline and weeklyTimeAvailability:
   - Return a new value if the user provides or corrects it.
   - Return null if the user hasn't mentioned it, or if the value
     is unchanged from the current state.
   - If the user explicitly wants to clear a field, add its name
     to clearFields and return null for that field.

2. For priorKnowledge and goals:
   - Put newly mentioned information in add.
   - Do not add anything that is already in the current state.
   - To remove an item, copy its text exactly as it appears in the
     current state. If nothing in the current state matches what
     the user wants removed, leave remove empty.
   - Do not infer removals.

3. A topic is the subject the user wants to learn.
   Do not automatically copy it into goals.

4. A goal is a specific outcome, such as building a project
   or preparing for an examination.

5. Do not invent information or infer removals.

6. Preferences describe how the user wants to learn.

   - depth can be "simple", "balanced", or "detailed".
   - Return a depth value only when the user expresses
     a clear preference about explanation complexity.
   - Return null if no depth preference is mentioned.

7. For preferences.approach:
   - Add explicitly mentioned learning methods to add.
   - Do not add anything already in the current state.
   - To remove a method, copy its text exactly as it appears in the
     current state. If nothing matches, leave remove empty.
   - Examples include practical examples, hands-on projects,
     exercises, visual explanations, and theoretical learning.
   - Do not infer preferences that the user hasn't expressed.

8. Do not confuse:
   - Prior knowledge: What the user already knows.
   - Goals: What the user wants to achieve.
   - Preferences: How the user prefers to learn.
`;


  const response = await generateWithRetry({
    model: "gemini-3.8-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: planningSchema
    }
  });

  return JSON.parse(response.text);
}

const blockSchema = {
  type: Type.OBJECT,
  properties: {
    type: {
      type: Type.STRING,
      enum: ["heading", "paragraph", "code", "video", "mcq"]
    },
    text: { type: Type.STRING, nullable: true },
    language: { type: Type.STRING, nullable: true },
    query: { type: Type.STRING, nullable: true },
    question: { type: Type.STRING, nullable: true },
    options: { type: Type.ARRAY, items: { type: Type.STRING }, nullable: true },
    answer: { type: Type.INTEGER, nullable: true },
    explanation: { type: Type.STRING, nullable: true }
  },
  required: ["type"]
};

const lessonSchema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING },
    objectives: { type: Type.ARRAY, items: { type: Type.STRING } },
    keyTopics: { type: Type.ARRAY, items: { type: Type.STRING } },
    suggestedReadings: { type: Type.ARRAY, items: { type: Type.STRING } },
    content: { type: Type.ARRAY, items: blockSchema }
  },
  required: ["title", "objectives", "keyTopics", "suggestedReadings", "content"]
};

// Remove null fields and drop malformed blocks
function cleanBlocks(blocks) {
  return blocks
    .map(b => {
      const clean = {};
      for (const [k, v] of Object.entries(b)) {
        if (v !== null && v !== undefined) clean[k] = v;
      }
      return clean;
    })
    .filter(b => {
      if (b.type === "mcq") {
        return (
          b.question &&
          Array.isArray(b.options) &&
          b.options.length >= 2 &&
          Number.isInteger(b.answer) &&
          b.answer >= 0 &&
          b.answer < b.options.length
        );
      }
      if (b.type === "video") return !!b.query;
      return !!b.text;
    });
}

async function generateLessonContent(
  state,
  { courseTitle, moduleTitle, lessonTitle, siblingTitles = [] }
) {
  const prompt = `
You are writing one lesson of an online course.

Course: ${courseTitle}
Module: ${moduleTitle}
Lesson: ${lessonTitle}
Other lessons in this module (do not repeat their content): ${list(siblingTitles)}

Learner profile:
Level: ${state.level}
Prior knowledge: ${list(state.priorKnowledge)}
Goals: ${list(state.goals)}
Explanation depth: ${state.preferences.depth}
Preferred learning approach: ${list(state.preferences.approach)}
Language: ${state.language}

Rules:
1. objectives: 2-4 clear learning objectives. keyTopics: the main topics covered.
2. suggestedReadings: 2-4 names of well-known resources or topics to search for.
   Do not include URLs.
3. content: start with a heading block, then explain concepts step by step in
   paragraph blocks (text field). Use "simple", "balanced" or "detailed" depth
   as given in the profile.
4. Add a code block (text = the code, language = its language) only when the
   lesson needs it.
5. Add exactly one video block with a YouTube search query in "query".
   Never include a URL.
6. End with 4-5 mcq blocks. Each has: question, 3-4 options, answer (the
   zero-based index of the correct option) and a short explanation.
7. Match the learner's level and do not re-teach their prior knowledge.
8. Write in ${state.language}.
`;

  const response = await generateWithRetry({
    model: "gemini-3.8-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: lessonSchema
    }
  });

  const lesson = JSON.parse(response.text);
  const content = cleanBlocks(lesson.content);

  if (content.length === 0) {
    throw new Error("Gemini returned no usable lesson content.");
  }

  return { ...lesson, content };
}

module.exports = {
  generateCourseOutline,
  generateLessonContent,
  extractPlanningInfo
};
