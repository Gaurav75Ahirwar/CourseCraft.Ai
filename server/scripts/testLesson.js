require("dotenv").config();
const { generateCourseOutline, generateLessonContent } = require("../services/geminiService");

const state = {
    topic: "Node.js",
    level: "Beginner",
    priorKnowledge: ["JavaScript basics"],
    goals: ["Build a REST API"],
    deadline: null,
    weeklyTimeAvailability: null,
    language: "English",
    preferences: { depth: "balanced", approach: ["hands-on projects"] }
};

(async () => {
    const outline = await generateCourseOutline(state);
    console.log(outline.title, "-", outline.modules.length, "modules");
    console.log(outline.modules.map(m => m.lessons.length));

    const m = outline.modules[0];
    const lesson = await generateLessonContent(state, {
        courseTitle: outline.title,
        moduleTitle: m.title,
        lessonTitle: m.lessons[0].title,
        siblingTitles: m.lessons.slice(1).map(l => l.title)
    });
    console.log(JSON.stringify(lesson, null, 2));
})();