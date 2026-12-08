const pad = (n) => String(n).padStart(2, "0");

// "2026-12-06", in the user's own time zone
export const dateKey = (date) =>
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

// Whole days since 1970 for a "2026-12-06" key (safe across daylight-saving changes)
const dayNumber = (key) => {
    const [y, m, d] = key.split("-").map(Number);
    return Math.round(Date.UTC(y, m - 1, d) / 86400000);
};

// Map: day -> the lessons read that day, oldest first
export function groupByDay(items) {
    const days = new Map();

    for (const item of items) {
        const key = dateKey(new Date(item.completedAt));
        if (!days.has(key)) days.set(key, []);
        days.get(key).push(item);
    }
    for (const list of days.values()) {
        list.sort((a, b) => new Date(a.completedAt) - new Date(b.completedAt));
    }

    return days;
}

// 6 weeks of days (Monday first) around a month
export function monthGrid(year, month) {
    const first = new Date(year, month, 1);
    const offset = (first.getDay() + 6) % 7;

    return Array.from({ length: 42 }, (_, i) => {
        const date = new Date(year, month, 1 - offset + i);
        return { date, key: dateKey(date), inMonth: date.getMonth() === month };
    });
}

// Days in a row with at least one lesson read, up to today (or yesterday, if today has none yet)
export function currentStreak(days, today = new Date()) {
    const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    if (!days.has(dateKey(cursor))) cursor.setDate(cursor.getDate() - 1);

    let streak = 0;
    while (days.has(dateKey(cursor))) {
        streak += 1;
        cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
}

// The longest run of consecutive days with reading, ever
export function longestStreak(days) {
    const numbers = [...days.keys()].map(dayNumber).sort((a, b) => a - b);

    let best = 0;
    let run = 0;
    let previous = null;

    for (const n of numbers) {
        run = previous !== null && n === previous + 1 ? run + 1 : 1;
        if (run > best) best = run;
        previous = n;
    }

    return best;
}

// "Today", "Yesterday", or "Tuesday, 8 December" (with the year when it isn't this year)
export function dayHeading(key, today = new Date()) {
    const [y, m, d] = key.split("-").map(Number);
    const diff = dayNumber(dateKey(today)) - dayNumber(key);

    if (diff === 0) return "Today";
    if (diff === 1) return "Yesterday";

    return new Date(y, m - 1, d).toLocaleDateString(undefined, {
        weekday: "long",
        day: "numeric",
        month: "long",
        ...(y !== today.getFullYear() ? { year: "numeric" } : {}),
    });
}