// Where a lesson sits in a course: { mi, li, mod, lesson }, or null
export function locateLesson(course, lessonId) {
    for (let mi = 0; mi < course.modules.length; mi++) {
        const mod = course.modules[mi];
        const li = mod.lessons.findIndex((l) => l._id === lessonId);
        if (li !== -1) return { mi, li, mod, lesson: mod.lessons[li] };
    }
    return null;
}