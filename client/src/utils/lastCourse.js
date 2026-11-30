const KEY = "lastCourseId";

export function getLastCourseId() {
    try {
        return localStorage.getItem(KEY);
    } catch {
        return null;
    }
}

export function setLastCourseId(id) {
    try {
        localStorage.setItem(KEY, id);
    } catch {
        // storage unavailable
    }
}

export function clearLastCourseId(id) {
    try {
        if (localStorage.getItem(KEY) === id) localStorage.removeItem(KEY);
    } catch {
        // storage unavailable
    }
}