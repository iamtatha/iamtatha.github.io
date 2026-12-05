import { SOCIAL_LINKS } from './site';

/** The Topmate booking panel, carrying over the previous site's figures. */
export const TOPMATE = {
  name: 'Tathagata Dey',
  role: 'AI Developer, Educator & Mentor',
  rating: 4.8,
  ratingOutOf: 5,
  href: SOCIAL_LINKS.topmate,
  handle: 'topmate.io/tathagata_dey',
  metrics: [
    { value: '200+', label: 'sessions taken' },
    { value: '150+', label: 'students mentored' },
  ],
  /** What sessions actually get booked for — drawn from the packages below. */
  topics: [
    'GATE mentorship',
    'M.Tech & IIT admissions',
    'AI/ML engineering roles',
    'Resume & interviews',
  ],
};

export interface ChannelVideo {
  /**
   * The 11-character YouTube video ID — the `v=` part of a watch URL, or the
   * last path segment of a youtu.be link. Fill these in and the videos embed
   * themselves; while an id is missing the entry falls back to a plain link.
   */
  id?: string;
  /** Used as the iframe's accessible name, and as the fallback link text. */
  title: string;
}

/** Videos featured from the YouTube channel. */
export const CHANNEL_VIDEOS: ChannelVideo[] = [
  // Titles are matched to each video from its thumbnail, since they are only
  // used as the iframe's accessible name — the player shows the real title.
  { id: 'fkZ3UQWoZTo', title: 'Future of AI, PhD in India' },
  { id: 'oVjLflVOgL4', title: 'What to Study after GATE' },
  { id: '1vbfw6_OpHQ', title: 'MTech CSE in IITs' },
];

export interface Service {
  title: string;
  summary: string;
  includes: string[];
  cta: string;
  href: string;
}

export const services: Service[] = [
  {
    title: 'GATE Mate: Your own GATE Mentor 2026',
    summary: 'One-on-one direction for your GATE attempt, from someone who ranked 21st.',
    includes: [
      'A roadmap for completing the syllabus on time',
      'Recommendations on coaching and test series',
      "Interview and preparation detail other rankers don't share publicly",
    ],
    cta: 'Book Session',
    href: SOCIAL_LINKS.topmate,
  },
  {
    title: 'AI Engineering ToolKit',
    summary: 'An all-in-one package for breaking into applied AI and ML roles.',
    includes: [
      'ML design sheet for product-based roles',
      '1:1 mentorship and AI project development guidance',
      'A referral to a target company',
      'A DSA sheet to work through',
    ],
    cta: 'Get Package',
    href: SOCIAL_LINKS.topmate,
  },
  {
    title: 'Resume Review',
    summary: 'A rewrite and a plan, aimed at recruiters and technical panels alike.',
    includes: [
      'Critique and rewriting of your resume',
      'A concrete prep plan for leading product companies',
      'Help with online assessments, HR rounds, and handling rejection',
      "Insider tips you won't find in blogs or on YouTube",
    ],
    cta: 'Book Review',
    href: SOCIAL_LINKS.topmate,
  },
];
