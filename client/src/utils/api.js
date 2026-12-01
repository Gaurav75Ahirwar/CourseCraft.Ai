const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

// Set once by AuthGate; returns a fresh access token (refreshing silently if needed)
let getToken = null;
export function setTokenGetter(fn) {
    getToken = fn;
}

async function request(path, options = {}) {
    const headers = { "Content-Type": "application/json" };

    if (getToken) {
        try {
            headers.Authorization = `Bearer ${await getToken()}`;
        } catch {
            throw new Error("Your session has expired. Please log in again.");
        }
    }

    const res = await fetch(`${API_BASE}${path}`, { ...options, headers });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || "Request failed");
    return data;
}

const post = (path, body = {}) =>
    request(path, { method: "POST", body: JSON.stringify(body) });

const patch = (path, body) =>
    request(path, { method: "PATCH", body: JSON.stringify(body) });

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
    updateCourse: (id, data) => patch(`/api/courses/${id}`, data),
    deleteCourse: (id) => request(`/api/courses/${id}`, { method: "DELETE" }),

    updateModule: (id, data) => patch(`/api/modules/${id}`, data),
    deleteModule: (id) => request(`/api/modules/${id}`, { method: "DELETE" }),

    updateLesson: (id, data) => patch(`/api/lessons/${id}`, data),
    deleteLesson: (id) => request(`/api/lessons/${id}`, { method: "DELETE" }),

    getMe: () => request("/api/me"),
    setUsername: (username) =>
        request("/api/me", { method: "PUT", body: JSON.stringify({ username }) }),

    getVideo: (query) => request(`/api/youtube?query=${encodeURIComponent(query)}`),
};