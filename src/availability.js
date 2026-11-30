/** Shared helpers for showing availability entries. day_of_week: 0 = Monday ... 6 = Sunday */
export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

/** 'YYYY-MM-DD' -> e.g. 'Thu 26 Nov 2026' (parsed as a local date, not UTC) */
export function formatDate(isoDate) {
    const [y, m, d] = isoDate.split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en-IE', {
        weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
    });
}

export function formatTimes(entry) {
    return entry.start_time ? `${entry.start_time} – ${entry.end_time}` : 'All day';
}

/** Today as 'YYYY-MM-DD' in the browser's local time (for <input type="date" min>). */
export function todayIso() {
    return new Date().toLocaleDateString('en-CA');
}
