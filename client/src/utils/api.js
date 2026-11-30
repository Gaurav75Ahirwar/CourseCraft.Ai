const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

async function request(path, options = {}) {
    const res = await fetch(`${API_BASE}${path}`, {
        headers: { "Content-Type": "application/json" },
        ...options,
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || "Request failed");
    return data;
}

const post = (path, body = {}) =>
    request(path, { method: "POST", body: JSON.stringify(body) });

export const api = {
    plan: (message, planningState) =>
        post("/api/generate/plan", { message, planningState }),
    answer: (planningState, field, answer) =>
        post("/api/generate/answer", { planningState, field, answer }),
    generateCourse: (planningState) =>
        post("/api/generate/course", { planningState }),
    generateLesson: (lessonId) => post(`/api/generate/lessons/${lessonId}`),
    getCourses: () => request("/api/courses"),
    getCourse: (id) => request(`/api/courses/${id}`),
    updateLesson: (id, data) =>
        request(`/api/lessons/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
    deleteLesson: (id) => request(`/api/lessons/${id}`, { method: "DELETE" }),
    updateModule: (id, data) =>
        request(`/api/modules/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
    deleteModule: (id) => request(`/api/modules/${id}`, { method: "DELETE" }),
    updateCourse: (id, data) =>
        request(`/api/courses/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
    deleteCourse: (id) => request(`/api/courses/${id}`, { method: "DELETE" }),
};