
const { GoogleGenAI, Type } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

async function generateCourseOutline(topic, level, duration) {
  const prompt = `
Create a course outline for the following:

Topic: ${topic}
Level: ${level}
Duration: ${duration}

Return a JSON object with this structure:
{
  "title": "Course title",
  "description": "Short course description",
  "modules": [
    {
      "title": "Module title",
      "lessons": [
        {
          "title": "Lesson title"
        }
      ]
    }
  ]
}

Generate 4 modules, each containing 3 lessons.
Return only valid JSON, without Markdown code fences.
`;

  const response = await ai.models.generateContent({
    model: "gemini-3.8-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json"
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


  const response = await ai.models.generateContent({
    model: "gemini-3.8-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: planningSchema
    }
  });

  return JSON.parse(response.text);
}

async function generateWithRetry(params, retries = 3) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await ai.models.generateContent(params);
    } catch (err) {
      const retryable = err.status === 503 || err.status === 429;
      if (!retryable || attempt === retries) throw err;
      await new Promise(r => setTimeout(r, 1000 * 2 ** attempt)); // 1s, 2s, 4s
    }
  }
}

module.exports = {
  generateCourseOutline,
  extractPlanningInfo
};
