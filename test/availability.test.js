import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { entriesForDay, unavailableOn, availableOn, clashesWithShift } from '../src/availability.js';

// Niamh (1) never works Mondays, but has a one-off "can work" on Monday 7 Dec
const entries = [
    { availability_id: 1, staff_id: 1, day_of_week: 0, specific_date: null, start_time: null, end_time: null, is_available: false },
    { availability_id: 2, staff_id: 1, day_of_week: null, specific_date: '2026-12-07', start_time: '17:00', end_time: '23:00', is_available: true },
    { availability_id: 3, staff_id: 2, day_of_week: 2, specific_date: null, start_time: '09:00', end_time: '13:00', is_available: false },
];

describe('availability.js', () => {
    it("uses someone's weekly pattern on an ordinary day", () => {
        assert.deepEqual(entriesForDay(entries, 1, '2026-12-14', 0).map(e => e.availability_id), [1]);
        assert.equal(unavailableOn(entries, 1, '2026-12-14', 0).length, 1);
    });

    it('lets a one-off date override the weekly pattern for that day', () => {
        assert.deepEqual(entriesForDay(entries, 1, '2026-12-07', 0).map(e => e.availability_id), [2]);
        assert.equal(unavailableOn(entries, 1, '2026-12-07', 0).length, 0);
        assert.equal(availableOn(entries, 1, '2026-12-07', 0).length, 1);
    });

    it("only returns that person's entries", () => {
        assert.deepEqual(entriesForDay(entries, 2, '2026-12-09', 2).map(e => e.availability_id), [3]);
        assert.deepEqual(entriesForDay(entries, 3, '2026-12-09', 2), []);
    });

    it('spots a shift that overlaps a time window', () => {
        const morning = entries[2];   // 09:00–13:00
        assert.equal(clashesWithShift(morning, '12:00', '17:00'), true);
        assert.equal(clashesWithShift(morning, '13:00', '17:00'), false, 'starting as it ends is fine');
        assert.equal(clashesWithShift(morning, '06:00', '09:00'), false, 'ending as it starts is fine');
    });

    it('treats an all-day entry as clashing with any shift', () => {
        assert.equal(clashesWithShift(entries[0], '18:00', '23:00'), true);
    });

    it('runs an overnight shift to midnight on the day it starts', () => {
        const evening = { start_time: '22:00', end_time: '23:30' };
        assert.equal(clashesWithShift(evening, '20:00', '02:00'), true);
        assert.equal(clashesWithShift({ start_time: '01:00', end_time: '05:00' }, '20:00', '02:00'), false);
    });
});
