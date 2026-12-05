export interface AcademicEntry {
  /**
   * The plain-language level, which leads the entry — "Master's" reads faster
   * than "M.Tech" to anyone outside the Indian system.
   */
  level: string;
  /** The formal qualification, shown just beneath. Absent for school years. */
  qualification?: string;
  /** Field of study, paired with the qualification. */
  field?: string;
  institution: string;
  /** Key into the logo map in experience.astro. Omit for no logo. */
  logo?: 'iitb';
  year: string;
  performance: string;
}

export const academics: AcademicEntry[] = [
  {
    level: "Master's",
    qualification: 'M.Tech',
    field: 'Computer Science and Engineering',
    institution: 'Indian Institute of Technology, Bombay',
    logo: 'iitb',
    year: '2024',
    performance: '8.79/10 CPI',
  },
  {
    level: "Bachelor's",
    qualification: 'B.Tech',
    field: 'Computer Science and Engineering',
    institution: 'Govt. College of Engineering and Textile Technology, Kolkata',
    year: '2022',
    performance: '9.13/10 CGPA',
  },
  {
    level: 'Higher Secondary',
    institution: 'Uttarpara Govt. High School',
    year: '2018',
    performance: '91.00%',
  },
  {
    level: 'Secondary',
    institution: 'Uttarpara Govt. High School',
    year: '2016',
    performance: '93.00%',
  },
];

export interface Honour {
  title: string;
  year: string;
  detail: string;
}

export const honours: Honour[] = [
  {
    title: 'Best Research Poster Award',
    year: '2024',
    detail: 'Awarded at RISC 2024 by the Department of CSE, IIT Bombay, for best research work.',
  },
  {
    title: 'All India Rank 21, GATE CS',
    year: '2022',
    detail: 'Ranked 21st nationally among roughly 1.5 lakh candidates.',
  },
  {
    title: 'JBNSTS Senior Scholar Awardee',
    year: '2018',
    detail: 'Granted for academic excellence and unique problem-solving skills.',
  },
];

export interface CourseGroup {
  label: string;
  courses: { title: string; instructor: string }[];
}

/** Graduate coursework at IIT Bombay, grouped as on the previous site. */
export const courseGroups: CourseGroup[] = [
  {
    label: 'Core computer science',
    courses: [
      { title: 'Software Lab', instructor: 'Prof. Bhaskaran Raman' },
      { title: 'Virtualization and Cloud Computing', instructor: 'Prof. Purushottam Kulkarni' },
      { title: 'Design and Engineering Computing Systems', instructor: 'Prof. Mythili Vutukuru' },
      { title: 'Algorithms and Complexity', instructor: 'Prof. Mrinal Kumar' },
    ],
  },
  {
    label: 'Artificial intelligence',
    courses: [
      { title: 'Research & Development I', instructor: 'Prof. Pushpak Bhattacharyya' },
      {
        title: 'Deep Learning for Natural Language Processing',
        instructor: 'Prof. Pushpak Bhattacharyya',
      },
      { title: 'Advanced Machine Learning', instructor: 'Prof. Sunita Sarawagi' },
      { title: 'Foundations of Machine Learning', instructor: 'Prof. Preethi Jyothi' },
    ],
  },
];
