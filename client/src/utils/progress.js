export function countProgress(course) {
    const lessons = course.modules.flatMap((m) => m.lessons);
    return {
        done: lessons.filter((l) => l.status === "done").length,
        total: lessons.length,
    };
}

// First lesson that isn't marked read yet (falls back to the very first one)
export function findResume(course) {
    for (let mi = 0; mi < course.modules.length; mi++) {
        const lessons = course.modules[mi].lessons;
        for (let li = 0; li < lessons.length; li++) {
            if (lessons[li].status !== "done") return { mi, li };
        }
    }
    return { mi: 0, li: 0 };
}