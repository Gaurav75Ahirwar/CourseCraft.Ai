const { createPlanningState, mergePlanningInfo } = require("../services/planningService");

let state = createPlanningState();
state.priorKnowledge = ["Python basics"];
state.preferences.approach = ["Visual explanations"];

const fakeExtraction = {
    topic: "",                       // empty string, should become null
    level: "Beginner",
    deadline: null,
    weeklyTimeAvailability: null,
    clearFields: [],
    priorKnowledge: { add: ["python", "SQL"], remove: ["python basics"] },
    goals: { add: ["Build a project"], remove: [] },
    preferences: {
        depth: null,
        approach: { add: ["hands-on projects"], remove: ["visual explanations"] }
    }
};

console.log(mergePlanningInfo(state, fakeExtraction));