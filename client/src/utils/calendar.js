const pad = (n) => String(n).padStart(2, "0");

// "2026-12-06", in the user's own time zone
export const dateKey = (date) =>
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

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