/**
 * Date helpers for the roster. Dates stay as plain strings like the API sends them:
 *   day: 'YYYY-MM-DD'    dateTime: 'YYYY-MM-DDTHH:MM'
 * They're only turned into Date objects (in local time, never UTC) to do arithmetic.
 */

export const DAY_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/** Date -> 'YYYY-MM-DD' in local time */
export function toIso(date) {
    return date.toLocaleDateString('en-CA');
}

/** 'YYYY-MM-DD' -> local Date (new Date('YYYY-MM-DD') would be UTC and can land on the wrong day) */
function fromIso(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d);
}

export function addDays(iso, n) {
    const date = fromIso(iso);
    date.setDate(date.getDate() + n);
    return toIso(date);
}

/** The Monday of the week containing `iso` (default: today) */
export function mondayOf(iso = toIso(new Date())) {
    const day = fromIso(iso).getDay();          // 0 = Sunday ... 6 = Saturday
    return addDays(iso, day === 0 ? -6 : 1 - day);
}

/** The 7 dates of the week starting on Monday `weekStart` */
export function weekDays(weekStart) {
    return Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
}

/** '2026-12-07T09:00' -> '09:00' */
export const timeOf = dateTime => dateTime.slice(11, 16);

/** '2026-12-07T09:00' -> '2026-12-07' */
export const dayOf = dateTime => dateTime.slice(0, 10);
