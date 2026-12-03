
const {
    createPlanningState,
    mergePlanningInfo
} = require("../services/planningService");

// Initial planning state
const initialState = {
    ...createPlanningState(),
    topic: "Machine Learning",
    level: "Beginner",
    priorKnowledge: ["Python", "Statistics"],
    goals: ["Build projects"],
    deadline: "six weeks",
    weeklyTimeAvailability: "5 hours per week",
    preferences: {
        depth: "balanced",
        approach: ["Examples", "Exercises"]
    }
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
    },

    preferences: {
        depth: "simple",
        approach: {
            add: ["Hands-on projects", "Visual explanations"],
            remove: ["Examples"]
        }
    }
};

// Test 1: General planning updates
const updatedState = mergePlanningInfo(
    initialState,
    extractedInfo
);

console.log(
    "\nTest 1: Updated planning state"
);

console.log(
    JSON.stringify(updatedState, null, 2)
);

// Test 2: Explicitly clear deadline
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
    "\nTest 2: State after clearing deadline"
);

console.log(
    JSON.stringify(clearedState, null, 2)
);

// Test 3: Preserve depth when extraction returns null
const preserveDepthInfo = {
    ...extractedInfo,
    topic: null,
    level: null,
    deadline: null,
    weeklyTimeAvailability: null,
    clearFields: [],

    priorKnowledge: { add: [], remove: [] },
    goals: { add: [], remove: [] },

    preferences: {
        depth: null,
        approach: {
            add: [],
            remove: []
        }
    }
};

const preservedState = mergePlanningInfo(
    updatedState,
    preserveDepthInfo
);

console.log(
    "\nTest 3: State after preserving existing preferences"
);

console.log(
    JSON.stringify(preservedState.preferences, null, 2)
);
