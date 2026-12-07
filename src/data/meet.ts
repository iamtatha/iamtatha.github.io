/** Cities where Tatha is usually around. Anything else shows the "who travels?" question. */
export const MEET_CITIES = ['Kolkata', 'Bengaluru'];

/** Weekdays open for meetings (0 = Sunday). */
export const MEET_DAYS = [0, 1, 2, 3, 4, 5, 6];

/** Minutes between selectable times; the list covers the whole day. */
export const MEET_TIME_STEP = 15;

/** How far ahead a meeting can be booked, in days. */
export const MEET_HORIZON_DAYS = 60;

export const MEET_TYPES = [
  { value: 'Professional', hint: 'Work, collaboration, mentoring' },
  { value: 'Casual', hint: 'Coffee, chat, hanging out' },
  { value: 'Date', hint: 'Yes, really' },
  { value: 'Come and find out', hint: 'A surprise' },
];

export const MEET_EMAIL = 'tathagata2403@gmail.com';
