import { describe, it, expect } from 'vitest';
import { formatDuration, monthsInPeriod, parsePeriod, totalMonths } from '../lib/duration';

// 27 Dec 2026, so "Present" means Dec 2026
const now = new Date(2026, 11, 27);

describe('parsePeriod', () => {
    it('reads a start and end month', () => {
        expect(parsePeriod('Nov 2023 – Aug 2025', now)).toEqual({ start: 2023 * 12 + 10, end: 2025 * 12 + 7 });
    });

    it('reads "Present" as the current month', () => {
        expect(parsePeriod('Sep 2025 – Present', now)).toEqual({ start: 2025 * 12 + 8, end: 2026 * 12 + 11 });
        expect(parsePeriod('Sep 2025 – present', now)).toEqual({ start: 2025 * 12 + 8, end: 2026 * 12 + 11 });
    });

    it('counts a "Present" role as 1 month once its start month has arrived in UTC+14', () => {
        // 2026-12-31T10:30Z is already 1 Jan 2027 in UTC+14, while UTC and NZDT (UTC+13) are still on 31 Dec 2026
        const monthTurnInEarliestZone = new Date('2026-12-31T10:30:00Z');
        expect(monthsInPeriod('Jan 2027 – Present', monthTurnInEarliestZone)).toBe(1);
    });

    it('accepts hyphens, em dashes, full month names and "Sept"', () => {
        expect(monthsInPeriod('Jan 2020 - Feb 2020', now)).toBe(2);
        expect(monthsInPeriod('January 2020—March 2020', now)).toBe(3);
        expect(monthsInPeriod('Sept 2020 – Sep. 2020', now)).toBe(1);
        expect(monthsInPeriod('  mar 2023 – oct 2023  ', now)).toBe(8);
    });

    it.each([
        ['a year range', '2025 – Present'],
        ['a single year', '2024'],
        ['a single month', 'Sep 2025'],
        ['"Present" first', 'Present – Sep 2025'],
        ['an end before the start', 'Aug 2025 – Nov 2023'],
        ['a start after the current month', 'Jan 2027 – Present'],
        ['an unknown month', 'Foo 2020 – Mar 2021'],
        ['an unknown end month', 'Mar 2021 – Foo 2021'],
        ['a misspelt month', 'Marc 2020 – Mar 2021'],
        ['three parts', 'Jan 2020 – Feb 2020 – Mar 2020'],
        ['an empty string', ''],
    ])('returns null for %s', (_, period) => {
        expect(parsePeriod(period, now)).toBeNull();
        expect(monthsInPeriod(period, now)).toBeNull();
    });
});

describe('monthsInPeriod', () => {
    it('counts both the first and last month', () => {
        expect(monthsInPeriod('Jul 2022 – Sep 2022', now)).toBe(3);
        expect(monthsInPeriod('Nov 2023 – Aug 2025', now)).toBe(22);
        expect(monthsInPeriod('Mar 2023 – Mar 2023', now)).toBe(1);
        expect(monthsInPeriod('Sep 2025 – Present', now)).toBe(16);
    });
});

describe('totalMonths', () => {
    it('adds up back-to-back roles', () => {
        expect(totalMonths(['Sep 2025 – Present', 'Nov 2023 – Aug 2025', 'Mar 2023 – Oct 2023'], now)).toBe(46);
    });

    it('leaves out gaps and counts overlapping months once', () => {
        expect(totalMonths(['Jun 2020 – Jun 2020', 'Jan 2020 – Mar 2020'], now)).toBe(4);
        expect(totalMonths(['Jan 2020 – Jun 2020', 'Apr 2020 – Sep 2020'], now)).toBe(9);
    });

    it('returns null when any period cannot be read', () => {
        expect(totalMonths(['Sep 2025 – Present', '2023 – 2025'], now)).toBeNull();
    });

    it('returns 0 for no periods', () => {
        expect(totalMonths([], now)).toBe(0);
    });
});

describe('formatDuration', () => {
    it.each([
        [0, '0 mos', '0 months'],
        [1, '1 mo', '1 month'],
        [3, '3 mos', '3 months'],
        [12, '1 yr', '1 year'],
        [13, '1 yr 1 mo', '1 year 1 month'],
        [24, '2 yrs', '2 years'],
        [46, '3 yrs 10 mos', '3 years 10 months'],
    ])('formats %i months', (months, short, long) => {
        expect(formatDuration(months)).toEqual({ short, long });
    });
});
