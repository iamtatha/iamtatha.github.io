/**
 * Job tenure: turns `YYYY-MM` bounds into the two strings the experience page
 * shows — the date range ("July 2024 — Present") and the LinkedIn-style length
 * beside it ("2y 6m").
 *
 * Entries store months, not display text, so the range and the duration can
 * never disagree and a current role's length grows on its own. The cost is
 * that "Present" durations are computed at **build time**: a role's length is
 * only as fresh as the last deploy. For a site that redeploys on every post
 * that is close enough, and it beats a number that has to be edited by hand.
 */

/** A month, as stored in the data file. */
export type MonthString = string;

interface Month {
  year: number;
  /** 1–12, as written in the string — not a JS month index. */
  month: number;
}

const MONTH_PATTERN = /^(\d{4})-(0[1-9]|1[0-2])$/;

/**
 * Throws rather than falling back to a guess: a malformed date here would
 * otherwise show up as a plausible-looking but wrong tenure, which is worse
 * than a failed build.
 */
function parseMonth(value: MonthString, label: string): Month {
  const match = MONTH_PATTERN.exec(value);

  if (!match) {
    throw new Error(`${label}: expected a month as YYYY-MM (e.g. 2024-07), got "${value}"`);
  }

  return { year: Number(match[1]), month: Number(match[2]) };
}

function monthsBetween(from: Month, to: Month): number {
  return (to.year - from.year) * 12 + (to.month - from.month);
}

function currentMonth(): Month {
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() + 1 };
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function monthLabel({ year, month }: Month): string {
  return `${MONTH_NAMES[month - 1]} ${year}`;
}

/**
 * "July 2024 — Present", or "May 2023 — July 2023" for a role that has ended.
 * An em dash, matching the strings this replaced.
 */
export function formatRange(start: MonthString, end?: MonthString): string {
  const from = monthLabel(parseMonth(start, 'start'));
  return `${from} — ${end ? monthLabel(parseMonth(end, 'end')) : 'Present'}`;
}

/**
 * Tenure in the compact form LinkedIn uses: "2y 6m", "8m", "3y".
 *
 * Both end months count, so a role held only through May 2023 to July 2023 is
 * three months rather than two — this is how LinkedIn counts, and how people
 * describe a job themselves.
 *
 * `now` is injectable so the behaviour is testable without faking the clock.
 */
export function formatTenure(start: MonthString, end?: MonthString, now: Month = currentMonth()): string {
  const from = parseMonth(start, 'start');
  const to = end ? parseMonth(end, 'end') : now;

  if (monthsBetween(from, to) < 0) {
    throw new Error(
      `A role cannot end before it starts: ${monthLabel(from)} to ${monthLabel(to)}`
    );
  }

  const total = monthsBetween(from, to) + 1;
  const years = Math.floor(total / 12);
  const months = total % 12;

  if (years === 0) return `${months}m`;
  if (months === 0) return `${years}y`;

  return `${years}y ${months}m`;
}
