
const { GoogleGenAI } = require("@google/genai");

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


async function extractPlanningInfo(message) {
  const prompt = `
Extract course-planning changes from the user's message.

User message:
${message}

Return a JSON object with this structure:

{
    "topic": null,
    "level": null,
    "deadline": null,
    "weeklyTimeAvailability": null,
    "clearFields": [],
    "priorKnowledge": {
        "add": [],
        "remove": []
    },
    "goals": {
        "add": [],
        "remove": []
    },
    preferences: {
      depth: null,
      approach: {
        add: [],
        remove: []
      }
    }
}

Rules:

1. For topic, level, deadline and weeklyTimeAvailability:
   - Return a new value if the user provides or corrects it.
   - Return null if the user hasn't mentioned it.
   - If the user explicitly wants to clear a field, add its name
     to clearFields and return null for that field.

2. For priorKnowledge and goals:
   - Put newly mentioned information in add.
   - Put explicitly removed information in remove.
   - Do not repeat existing information unless the user
     explicitly mentions it as a correction or addition.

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
   - Examples include practical examples, hands-on projects,
     exercises, visual explanations, and theoretical learning.
   - Put explicitly rejected or removed methods in remove.
   - Do not infer preferences that the user hasn't expressed.

8. Do not confuse:
   - Prior knowledge: What the user already knows.
   - Goals: What the user wants to achieve.
   - Preferences: How the user prefers to learn.

9. Level must be Beginner, Intermediate, or Advanced.

10. Return only valid JSON without Markdown code fences.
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


module.exports = {
  generateCourseOutline,
  extractPlanningInfo
};
