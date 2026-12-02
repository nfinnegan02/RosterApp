/**
 * Hours maths for the roster page. Kept apart from the React components so it can be tested on its own.
 * start_at / end_at are 'YYYY-MM-DDTHH:MM', as the API sends them.
 */

/** Length of a shift in hours. Both ends are read as UTC so a clock change in the week doesn't skew it. */
export function hoursOf(shift) {
    return (Date.parse(`${shift.end_at}:00Z`) - Date.parse(`${shift.start_at}:00Z`)) / 3_600_000;
}

/** Total hours per staff_id for a list of shifts. Unfilled shifts are under the key `null`. */
export function hoursByStaff(shifts) {
    const totals = new Map();
    for (const shift of shifts) {
        totals.set(shift.staff_id, (totals.get(shift.staff_id) ?? 0) + hoursOf(shift));
    }
    return totals;
}

/** 7.5 -> '7.5h', 8 -> '8h', 7.333 -> '7.3h' */
export function formatHours(hours) {
    return `${Math.round(hours * 10) / 10}h`;
}

/**
 * The line under a name on the roster: "32h this week", "22h of 25h" when they have a weekly limit,
 * or "46h to fill" for the Unfilled row. `over` is true when they're past their limit.
 */
export function hoursSummary(hours, limit, unfilled = false) {
    const over = !unfilled && limit !== null && limit !== undefined && hours > Number(limit);
    let text;
    if (unfilled) text = `${formatHours(hours)} to fill`;
    else if (limit !== null && limit !== undefined) text = `${formatHours(hours)} of ${formatHours(Number(limit))}`;
    else text = `${formatHours(hours)} this week`;
    return { text: over ? `${text} (over limit)` : text, over };
}
