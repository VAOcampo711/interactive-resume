// Works out how long roles lasted from periods like "Sep 2025 – Present" or "Nov 2023 – Aug 2025".
// Months are counted inclusively, the way LinkedIn does, so "Jul 2022 – Sep 2022" is 3 months.

const MONTHS = [
    'january', 'february', 'march', 'april', 'may', 'june',
    'july', 'august', 'september', 'october', 'november', 'december',
];

// A month as a single number (year * 12 + month), so ranges are easy to compare and count
type MonthRange = { start: number; end: number };

// "Sep 2025", "Sep. 2025", "Sept 2025" or "September 2025"
const parseMonth = (text: string): number | null => {
    const match = /^([a-z]+)\.?\s+(\d{4})$/i.exec(text);
    if (!match) {
        return null;
    }
    const name = match[1].toLowerCase();
    const month = MONTHS.findIndex((m) => name === m || name === m.slice(0, 3) || (name === 'sept' && m === 'september'));
    return month === -1 ? null : Number(match[2]) * 12 + month;
};

// UTC+14 is the earliest timezone to enter a new month, so a role that started today in
// New Zealand isn't treated as in the future by a visitor or CI runner still on yesterday's date.
const latestMonthOnEarth = (now: Date) => {
    const utcPlus14 = new Date(now.getTime() + 14 * 60 * 60 * 1000);
    return utcPlus14.getUTCFullYear() * 12 + utcPlus14.getUTCMonth();
};

// The months a period covers, or null when it isn't "Mon YYYY – Mon YYYY" or "Mon YYYY – Present"
export function parsePeriod(period: string, now: Date): MonthRange | null {
    const parts = period.split(/[–—-]/).map((part) => part.trim());
    if (parts.length !== 2) {
        return null;
    }
    const start = parseMonth(parts[0]);
    if (start === null) {
        return null;
    }
    if (/^present$/i.test(parts[1])) {
        if (start > latestMonthOnEarth(now)) {
            return null;
        }
        const current = now.getFullYear() * 12 + now.getMonth();
        return { start, end: Math.max(start, current) };
    }
    const end = parseMonth(parts[1]);
    return end === null || end < start ? null : { start, end };
}

export const monthsInPeriod = (period: string, now: Date): number | null => {
    const range = parsePeriod(period, now);
    return range === null ? null : range.end - range.start + 1;
};

// Months covered by any of the periods: gaps between roles aren't counted, and overlaps count once.
// Null if any period can't be read, rather than a total that leaves part of it out.
export function totalMonths(periods: string[], now: Date): number | null {
    const months = new Set<number>();
    for (const period of periods) {
        const range = parsePeriod(period, now);
        if (range === null) {
            return null;
        }
        for (let month = range.start; month <= range.end; month++) {
            months.add(month);
        }
    }
    return months.size;
}

const count = (n: number, one: string, many: string) => {
    if (n === 0) {
        return '';
    }
    return `${n} ${n === 1 ? one : many}`;
};

// 46 -> { short: "3 yrs 10 mos", long: "3 years 10 months" }
export function formatDuration(months: number) {
    if (months <= 0) {
        return { short: '0 mos', long: '0 months' };
    }
    const years = Math.floor(months / 12);
    const rest = months % 12;
    const join = (...parts: string[]) => parts.filter(Boolean).join(' ');
    return {
        short: join(count(years, 'yr', 'yrs'), count(rest, 'mo', 'mos')),
        long: join(count(years, 'year', 'years'), count(rest, 'month', 'months')),
    };
}
