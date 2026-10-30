
const {
    createPlanningState,
    mergePlanningInfo
} = require("./services/planningService");

const initialState = {
    ...createPlanningState(),
    topic: "Machine Learning",
    level: "Beginner",
    priorKnowledge: ["Python", "Statistics"],
    goals: ["Build projects"],
    deadline: "six weeks",
    weeklyTimeAvailability: "5 hours per week"
};

// Simulate Gemini's extracted changes
const extractedInfo = {
    topic: null,
    level: null,
    deadline: "eight weeks",
    weeklyTimeAvailability: null,
    clearFields: [],
    priorKnowledge: {
        add: ["Machine Learning"],
        remove: ["Python"]
    },
    goals: {
        add: ["Prepare for interviews"],
        remove: []
    }
};

const updatedState = mergePlanningInfo(
    initialState,
    extractedInfo
);

console.log(
    "Updated state:",
    JSON.stringify(updatedState, null, 2)
);

// Test explicitly clearing a field
const clearDeadlineInfo = {
    ...extractedInfo,
    deadline: null,
    clearFields: ["deadline"]
};

const clearedState = mergePlanningInfo(
    updatedState,
    clearDeadlineInfo
);

console.log(
    "State after clearing deadline:",
    JSON.stringify(clearedState, null, 2)
);
