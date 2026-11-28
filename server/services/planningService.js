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

    return { field: missingFields[0], ...planningQuestions[missingFields[0]] };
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

    for (const field of info.clearFields) {
        if (info[field] !== null) {
            throw new Error(
                `${field} cannot be cleared and updated simultaneously.`
            );
        }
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

const norm = s => s.trim().toLowerCase();

function applyChanges(current, changes) {
    const removeSet = new Set(changes.remove.map(norm));
    const kept = current.filter(item => !removeSet.has(norm(item)));
    const seen = new Set(kept.map(norm));
    const added = [];

    for (const item of changes.add.map(i => i.trim())) {
        if (!seen.has(norm(item))) {
            seen.add(norm(item));
            added.push(item);
        }
    }

    return [...kept, ...added];
}

function mergePlanningInfo(state, extractedInfo) {
    // Gemini sometimes returns "" instead of null
    for (const f of ["topic", "level", "deadline", "weeklyTimeAvailability"]) {
        if (typeof extractedInfo[f] === "string" && !extractedInfo[f].trim()) {
            extractedInfo[f] = null;
        }
    }

    validatePlanningInfo(extractedInfo);

    const updatedState = { ...state };

    // 1. Update or clear scalar fields
    const scalarFields = ["topic", "level", "deadline", "weeklyTimeAvailability"];

    for (const field of scalarFields) {
        if (extractedInfo.clearFields.includes(field)) {
            updatedState[field] = null;
        } else if (extractedInfo[field] != null) {
            updatedState[field] = extractedInfo[field];
        }
    }

    // 2. Additions and removals in arrays
    for (const field of ["priorKnowledge", "goals"]) {
        updatedState[field] = applyChanges(
            state[field] || [],
            extractedInfo[field]
        );
    }

    // 3. Preferences
    updatedState.preferences = {
        depth: extractedInfo.preferences.depth ?? state.preferences.depth,
        approach: applyChanges(
            state.preferences.approach,
            extractedInfo.preferences.approach
        )
    };

    return updatedState;
}

async function processPlanningMessage(state, message) {
    if (typeof message !== "string" || !message.trim()) {
        throw new Error("Message must be a non-empty string.");
    }

    const extractedInfo = await extractPlanningInfo(message, state);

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