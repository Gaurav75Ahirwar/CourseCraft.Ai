
require("dotenv").config({
    path: require("path").join(__dirname, ".env")
});

const {
    createPlanningState,
    processPlanningMessage
} = require("./services/planningService");

async function testPlanningFlow() {
    let state = createPlanningState();

    const userMessage = `
    I want to learn about JavaScript and Development but,
    I don't really know where to start. Can you help me
    understand the basics first and then gradually move
    towards more advanced concepts? I'd prefer simple
    explanations with examples so I can actually understand
    what's going on rather than just memorizing things.
    `;

    console.log("\nUser message:", userMessage);

    const result = await processPlanningMessage(
        state,
        userMessage
    );

    state = result.planningState;

    console.log(
        "\nExtracted and updated planning state:"
    );

    console.log(JSON.stringify(state, null, 2));

    console.log("\nNext question:");

    console.log(
        JSON.stringify(result.nextQuestion, null, 2)
    );
}

testPlanningFlow().catch((error) => {
    console.error("Planning flow failed:", error.message);
});
