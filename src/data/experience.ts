export interface ExperienceEntry {
  /** Job title, or a description of the work where there was no formal title. */
  role: string;
  organisation: string;
  /**
   * Key into the LOGOS map in experience.astro. Omit for no logo. Adding one
   * means dropping the image into src/assets and adding a line to that map.
   */
  logo?: 'iitb' | 'coupa' | 'lgsi';
  /**
   * First month in the role, as `YYYY-MM`. The displayed date range and the
   * tenure beside it ("2y 6m") are both derived from this and `end`, so there
   * is no display string to keep in sync — see `src/lib/tenure.ts`.
   */
  start: string;
  /** Last month in the role, as `YYYY-MM`. Omit while the role is current. */
  end?: string;
  location?: string;
  summary?: string;
  /** Bullet points. Keep each to one line; omit the field entirely if empty. */
  highlights?: string[];
}

/**
 * TODO — one gap left: the LG Soft India summary. The text that was here
 * described the CFILT/IIT Bombay research instead, left over from the entry
 * this replaced, so it has been removed rather than reworded into something
 * invented. Add a sentence on what the internship actually involved.
 *
 * Note your home page bio still says "AI Engineer at Coupa Software" while the
 * title below is "Senior AI Engineer" — worth making those agree.
 */
export const experience: ExperienceEntry[] = [
  {
    role: 'Senior AI Engineer',
    organisation: 'Coupa Software',
    logo: 'coupa',
    start: '2024-07',
    summary:
      'Applied machine learning for enterprise products — taking models from prototype to production.',
    // highlights: ['...'],
  },
  {
    role: 'AI Developer Intern',
    organisation: 'LG Soft India',
    logo: 'lgsi',
    start: '2023-05',
    end: '2023-07',
  },
];
