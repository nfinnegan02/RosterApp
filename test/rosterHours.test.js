import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { hoursOf, hoursByStaff, formatHours, hoursSummary } from '../src/rosterHours.js';

const shift = (staff_id, start_at, end_at) => ({ staff_id, start_at, end_at });

describe('rosterHours.js', () => {
    it('measures a shift, including half hours and overnight', () => {
        assert.equal(hoursOf(shift(1, '2026-12-07T09:00', '2026-12-07T17:00')), 8);
        assert.equal(hoursOf(shift(1, '2026-12-07T12:30', '2026-12-07T18:00')), 5.5);
        assert.equal(hoursOf(shift(1, '2026-12-07T20:00', '2026-12-08T02:00')), 6);
    });

    it('is not thrown off by the clocks going back', () => {
        // 25 Oct 2026 is the night the clocks change in Ireland: a 9–5 shift is still 8 hours on the roster
        assert.equal(hoursOf(shift(1, '2026-10-25T09:00', '2026-10-25T17:00')), 8);
    });

    it('adds up each person, with unfilled shifts under null', () => {
        const totals = hoursByStaff([
            shift(1, '2026-12-07T09:00', '2026-12-07T17:00'),
            shift(1, '2026-12-08T12:30', '2026-12-08T18:00'),
            shift(2, '2026-12-07T18:00', '2026-12-07T23:00'),
            shift(null, '2026-12-07T09:00', '2026-12-07T13:00'),
            shift(null, '2026-12-07T09:00', '2026-12-07T15:00'),
        ]);
        assert.equal(totals.get(1), 13.5);
        assert.equal(totals.get(2), 5);
        assert.equal(totals.get(null), 10);
        assert.equal(totals.get(3), undefined);
    });

    it('rounds to one decimal place', () => {
        assert.equal(formatHours(8), '8h');
        assert.equal(formatHours(7.5), '7.5h');
        assert.equal(formatHours(20 / 3), '6.7h');
    });

    it('writes the line under each name', () => {
        assert.deepEqual(hoursSummary(38, null), { text: '38h this week', over: false });
        assert.deepEqual(hoursSummary(22, 25), { text: '22h of 25h', over: false });
        assert.deepEqual(hoursSummary(25, 25), { text: '25h of 25h', over: false }, 'exactly at the limit is fine');
        assert.deepEqual(hoursSummary(27.5, 25), { text: '27.5h of 25h (over limit)', over: true });
        assert.deepEqual(hoursSummary(46, null, true), { text: '46h to fill', over: false });
    });

    it('copes with a limit that arrives as text from MySQL', () => {
        assert.deepEqual(hoursSummary(30, '25'), { text: '30h of 25h (over limit)', over: true });
    });
});
