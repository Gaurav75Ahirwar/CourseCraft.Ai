const BASE = "http://127.0.0.1:5000/api/generate";

async function post(path, body) {
    const res = await fetch(BASE + path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
    });
    const data = await res.json();
    if (!res.ok) throw new Error(`${path} -> ${res.status}: ${JSON.stringify(data)}`);
    return data;
}

(async () => {
    let plan = await post("/plan", {
        message: "I want to learn Node.js and build a REST API. I know JavaScript basics."
    });
    console.log("next question:", plan.nextQuestion?.question || "none (ready)");

    if (!plan.ready) {
        plan = await post("/answer", {
            planningState: plan.planningState,
            field: plan.nextQuestion.field,
            answer: plan.nextQuestion.options ? plan.nextQuestion.options[0] : "Node.js"
        });
    }
    console.log("ready:", plan.ready);

    const { course } = await post("/course", { planningState: plan.planningState });
    console.log("course:", course.title, "|", course.modules.length, "modules");

    const firstLesson = course.modules[0].lessons[0];
    console.log("generating lesson:", firstLesson.title);

    const lesson = await post(`/lessons/${firstLesson._id}`, {});
    console.log("blocks:", lesson.content.length, "| enriched:", lesson.isEnriched);

    const again = await post(`/lessons/${firstLesson._id}`, {});
    console.log("second call returned the saved lesson:", again.content.length === lesson.content.length);
})().catch(err => console.error(err.message, err.cause));