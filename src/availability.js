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

/**
 * The availability entries that apply to one person on one day of the roster.
 * A one-off date entry overrides their weekly pattern for that day.
 * day: 'YYYY-MM-DD'; dayIndex: 0 = Monday ... 6 = Sunday
 */
export function entriesForDay(entries, staffId, day, dayIndex) {
    const mine = entries.filter(e => e.staff_id === staffId);
    const dated = mine.filter(e => e.specific_date === day);
    return dated.length > 0 ? dated : mine.filter(e => e.specific_date === null && e.day_of_week === dayIndex);
}

/** The "unavailable" entries for that person and day. */
export function unavailableOn(entries, staffId, day, dayIndex) {
    return entriesForDay(entries, staffId, day, dayIndex).filter(e => !e.is_available);
}

/** The "available" entries (shift requests) for that person and day. */
export function availableOn(entries, staffId, day, dayIndex) {
    return entriesForDay(entries, staffId, day, dayIndex).filter(e => e.is_available);
}

/**
 * Does an entry's time window overlap a shift from `start` to `end` ('HH:MM') on that day?
 * For an unavailable entry that's a clash; for an available one it means the request is covered.
 * An overnight shift (end <= start) is treated as running to midnight.
 */
export function clashesWithShift(entry, start, end) {
    if (!entry.start_time) return true;                  // the entry covers the whole day
    const shiftEnd = end <= start ? '24:00' : end;
    return entry.start_time < shiftEnd && start < entry.end_time;
}
