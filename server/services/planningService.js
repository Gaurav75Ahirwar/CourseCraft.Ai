const { extractPlanningInfo } = require("./geminiService");

function createPlanningState() {
    return {
        topic: null,
        level: null,
        priorKnowledge: [],
        goals: [],
        deadline: null,
        weeklyTimeAvailability: null,
        language: "English",
        preferences: {
            depth: "balanced",
            approach: []
        }
    };
}

function getMissingFields(state) {
    const requiredFields = ["topic", "level"];

    return requiredFields.filter(
        field => !state[field]
    );
}

const planningQuestions = {
    topic: {
        question: "What would you like to learn?",
        options: null
    },
    level: {
        question: "What's your current level in this subject?",
        options: [
            "Beginner",
            "Intermediate",
            "Advanced"
        ]
    }
};

function getNextQuestion(state) {
    const missingFields = getMissingFields(state);

    if (missingFields.length === 0) {
        return null;
    }

    return planningQuestions[missingFields[0]];
}

function submitAnswer(state, field, answer) {
    if (field === "topic") {
        if (typeof answer !== "string" || !answer.trim()) {
            throw new Error("Topic must be a non-empty string.");
        }

        return {
            ...state,
            topic: answer.trim()
        };
    }

    if (field === "level") {
        const validLevels = [
            "Beginner",
            "Intermediate",
            "Advanced"
        ];

        if (!validLevels.includes(answer)) {
            throw new Error("Invalid level selected.");
        }

        return {
            ...state,
            level: answer
        };
    }

    throw new Error("Invalid planning field.");
}

function validatePlanningInfo(info) {
    if (!info || typeof info !== "object" || Array.isArray(info)) {
        throw new Error("Invalid planning information.");
    }

    const validLevels = [
        "Beginner",
        "Intermediate",
        "Advanced"
    ];

    if (
        info.level != null &&
        !validLevels.includes(info.level)
    ) {
        throw new Error("Invalid level.");
    }

    const scalarFields = [
        "topic",
        "deadline",
        "weeklyTimeAvailability"
    ];

    for (const field of scalarFields) {
        if (
            info[field] != null &&
            (typeof info[field] !== "string" || !info[field].trim())
        ) {
            throw new Error(`Invalid value for ${field}.`);
        }
    }

    const clearableFields = [
        "topic",
        "level",
        "deadline",
        "weeklyTimeAvailability"
    ];

    if (
        !Array.isArray(info.clearFields) ||
        !info.clearFields.every(
            field => clearableFields.includes(field)
        )
    ) {
        throw new Error("Invalid clearFields.");
    }

    const arrayFields = ["priorKnowledge", "goals"];

    for (const field of arrayFields) {
        const changes = info[field];

        if (
            !changes ||
            typeof changes !== "object" ||
            Array.isArray(changes) ||
            !Array.isArray(changes.add) ||
            !Array.isArray(changes.remove)
        ) {
            throw new Error(`Invalid structure for ${field}.`);
        }

        for (const operation of ["add", "remove"]) {
            if (
                !changes[operation].every(
                    item => typeof item === "string" && item.trim()
                )
            ) {
                throw new Error(`Invalid ${field}.${operation}.`);
            }
        }
    }

    // Validate preferences
    const preferences = info.preferences;

    if (!preferences || typeof preferences !== "object" ||
        Array.isArray(preferences)) {
        throw new Error("Invalid preferences structure.");
    }

    const validDepths = ["simple", "balanced", "detailed"];

    if (preferences.depth !== null &&
        !validDepths.includes(preferences.depth)) {
        throw new Error("Invalid preference depth.");
    }

    const approach = preferences.approach;

    if (!approach || typeof approach !== "object" ||
        Array.isArray(approach) ||
        !Array.isArray(approach.add) ||
        !Array.isArray(approach.remove)) {
        throw new Error("Invalid preferences.approach structure.");
    }

    for (const operation of ["add", "remove"]) {
        if (!approach[operation].every(
            item => typeof item === "string" && item.trim()
        )) {
            throw new Error(`Invalid preferences.approach.${operation}.`);
        }
    }

    return info;
}


function mergePlanningInfo(state, extractedInfo) {
    validatePlanningInfo(extractedInfo);

    const updatedState = { ...state };

    // 1. Update or clear scalar fields
    const scalarFields = [
        "topic",
        "level",
        "deadline",
        "weeklyTimeAvailability"
    ];

    for (const field of scalarFields) {
        if (extractedInfo.clearFields.includes(field)) {
            updatedState[field] = null;
        } else if (extractedInfo[field] != null) {
            updatedState[field] = extractedInfo[field];
        }
    }

    // 2. Handle additions and removals in arrays
    const arrayFields = ["priorKnowledge", "goals"];

    for (const field of arrayFields) {
        const changes = extractedInfo[field];

        const currentItems = state[field] || [];

        const remainingItems = currentItems.filter(
            item => !changes.remove.includes(item)
        );

        updatedState[field] = [
            ...new Set([
                ...remainingItems,
                ...changes.add.map(item => item.trim())
            ])
        ];
    }

    // 3. Handle preferences
    const currentPreferences = state.preferences;

    const newDepth = extractedInfo.preferences.depth;

    updatedState.preferences = {
        depth: newDepth ?? currentPreferences.depth,

        approach: [
            ...new Set([
                ...currentPreferences.approach.filter(
                    item => !extractedInfo.preferences.approach.remove.includes(item)
                ),
                ...extractedInfo.preferences.approach.add.map(
                    item => item.trim()
                )
            ])
        ]
    };

    return updatedState;
}

async function processPlanningMessage(state, message) {
    if (typeof message !== "string" || !message.trim()) {
        throw new Error("Message must be a non-empty string.");
    }

    const extractedInfo = await extractPlanningInfo(message);

    const updatedState = mergePlanningInfo(
        state,
        extractedInfo
    );

    return {
        planningState: updatedState,
        nextQuestion: getNextQuestion(updatedState)
    };
}

module.exports = {
    createPlanningState,
    getMissingFields,
    getNextQuestion,
    submitAnswer,
    mergePlanningInfo,
    validatePlanningInfo,
    processPlanningMessage
};