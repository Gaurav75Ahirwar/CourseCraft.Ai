
require("dotenv").config({
    path: require("path").join(__dirname, "..", ".env")
});

const {
    createPlanningState,
    processPlanningMessage
} = require("../services/planningService");

async function testPlanningFlow() {
    let state = createPlanningState();

    // First message: Initial course planning
    const firstMessage = `
I want to learn JavaScript and web development. I know a little HTML and CSS, but I'm completely new to JavaScript.

My main goal is to become good enough at web development to build full-stack projects independently.

I'd prefer simple explanations with practical examples and hands-on projects rather than just theoretical explanations.

I can dedicate around 8-10 hours every week, and I'd like to complete this learning journey in about 4 months.
`;

    console.log("\n========== FIRST MESSAGE ==========");
    console.log(firstMessage);

    const firstResult = await processPlanningMessage(
        state,
        firstMessage
    );

    state = firstResult.planningState;

    console.log("\nPlanning state after first message:");
    console.log(JSON.stringify(state, null, 2));

    console.log("\nNext question:");
    console.log(firstResult.nextQuestion);

    // Second message: Modify existing planning information
    const secondMessage = `
Actually, I already know basic JavaScript.
I would prefer detailed explanations instead of simple ones,
and I can now dedicate only 5 hours per week.
`;

    console.log("\n========== SECOND MESSAGE ==========");
    console.log(secondMessage);

    const secondResult = await processPlanningMessage(
        state,
        secondMessage
    );

    state = secondResult.planningState;

    console.log("\nPlanning state after second message:");
    console.log(JSON.stringify(state, null, 2));

    console.log("\nNext question:");
    console.log(secondResult.nextQuestion);
}

testPlanningFlow().catch(error => {
    console.error("\nPlanning flow failed:", error);
});
