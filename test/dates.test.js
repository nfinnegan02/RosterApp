import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { addDays, mondayOf, weekDays, timeOf, dayOf } from '../src/dates.js';

describe('dates.js', () => {
    it('adds days across the end of a month and a year', () => {
        assert.equal(addDays('2026-11-30', 1), '2026-12-01');
        assert.equal(addDays('2026-12-31', 1), '2027-01-01');
        assert.equal(addDays('2027-03-01', -1), '2027-02-28');
    });

    it('is not thrown off by the clocks changing (Ireland, 29 March 2026)', () => {
        assert.equal(addDays('2026-03-28', 1), '2026-03-29');
        assert.equal(addDays('2026-03-29', 1), '2026-03-30');
        assert.equal(addDays('2026-10-25', 1), '2026-10-26');
    });

    it('finds the Monday of any day in the week, Sunday included', () => {
        assert.equal(mondayOf('2026-12-07'), '2026-12-07');   // Monday
        assert.equal(mondayOf('2026-12-10'), '2026-12-07');   // Thursday
        assert.equal(mondayOf('2026-12-13'), '2026-12-07');   // Sunday belongs to the week before it
        assert.equal(mondayOf('2027-01-01'), '2026-12-28');   // across the new year
    });

    it('lists the seven days of a week', () => {
        assert.deepEqual(weekDays('2026-12-28'),
            ['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03']);
    });

    it('splits an API date-time into day and time', () => {
        assert.equal(dayOf('2026-12-07T09:30'), '2026-12-07');
        assert.equal(timeOf('2026-12-07T09:30'), '09:30');
    });
});
