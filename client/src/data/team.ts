/**
 * Single source of truth for the /team page. Edit this file to change the team.
 *
 * Portraits
 * - Images live in client/public/images/team/ as a 4:5 crop in two sizes (640 and 320 wide).
 * - `kind` is 'photo' for a real photo and 'avatar' for an illustration the member picked. It only
 *   changes the alt text.
 * - Crop is handled in CSS (4:5, `focus` sets the focal point).
 *
 * Optional fields: `bio`, `skills` and `links`. They are left out when there is no real content and
 * the page simply omits them.
 */

export interface Localized {
  en: string;
  ar: string;
}

export interface TeamPhoto {
  src: string;
  srcSet?: string;
  /** CSS object-position, defaults to a face-friendly '50% 22%'. */
  focus?: string;
  kind?: 'photo' | 'avatar';
}

export interface TeamLinks {
  linkedin?: string;
  github?: string;
}

export interface TeamMember {
  id: string;
  name: Localized;
  role: Localized;
  /** Optional second line under the role, shown as a small badge. */
  badge?: Localized;
  photo?: TeamPhoto;
  links?: TeamLinks;
  bio?: Localized;
  skills?: readonly string[];
}

const portrait = (file: string, focus: string, kind: 'photo' | 'avatar'): TeamPhoto => ({
  src: `/images/team/${file}.jpg`,
  srcSet: `/images/team/${file}-320.jpg 320w, /images/team/${file}.jpg 640w`,
  focus,
  kind,
});

export const TEAM: readonly TeamMember[] = [
  {
    id: 'yousef-metawea',
    name: { en: 'Yousef Metawea', ar: 'يوسف مطاوع' },
    role: { en: 'Team Leader & Full Stack Developer', ar: 'قائد الفريق ومطوّر Full Stack' },
    badge: { en: 'Open Source Contributor', ar: 'مساهم في المشاريع مفتوحة المصدر' },
    photo: portrait('yousef-metawea', '50% 24%', 'photo'),
    links: {
      linkedin: 'https://www.linkedin.com/in/yousef-metawea-bb0603322',
      github: 'https://github.com/yousefmetawea',
    },
  },
  {
    id: 'habiba-hatem',
    name: { en: 'Habiba Hatem', ar: 'حبيبة حاتم' },
    role: { en: 'Backend', ar: 'Backend' },
    photo: portrait('habiba', '50% 30%', 'photo'),
  },
  {
    id: 'reem-sabry',
    name: { en: 'Reem Sabry', ar: 'ريم صبري' },
    role: { en: 'Front-end', ar: 'Front-end' },
    photo: portrait('reem', '60% 35%', 'avatar'),
  },
  {
    id: 'kholoud-mohamed',
    name: { en: 'Kholoud Mohamed', ar: 'خلود محمد' },
    role: { en: 'UI/UX', ar: 'UI/UX' },
    photo: portrait('kholoud', '50% 35%', 'avatar'),
  },
  {
    id: 'abdelrahman-mustafa',
    name: { en: 'Abdelrahman Mustafa', ar: 'عبد الرحمن مصطفى' },
    role: {
      en: 'Project Planning & Management Specialist',
      ar: 'أخصائي تخطيط وإدارة المشاريع',
    },
    photo: portrait('abdelrahman', '50% 28%', 'photo'),
  },
];

export interface ProjectShot {
  id: 'plan' | 'ai' | 'discover' | 'stay';
  src: string;
  srcSet: string;
}

/** Real screenshots of the running YourTrip build. */
export const PROJECT_SHOTS: readonly ProjectShot[] = (
  ['plan', 'ai', 'discover', 'stay'] as const
).map((id) => ({
  id,
  src: `/images/team/project-${id}.jpg`,
  srcSet: `/images/team/project-${id}-720.jpg 720w, /images/team/project-${id}.jpg 1440w`,
}));

export const DISCIPLINES = [
  'research',
  'design',
  'frontend',
  'backend',
  'ai',
  'experience',
] as const;

export interface JourneyStep {
  id: string;
}

export const JOURNEY: readonly JourneyStep[] = [
  { id: 'idea' },
  { id: 'research' },
  { id: 'design' },
  { id: 'frontend' },
  { id: 'backend' },
  { id: 'ai' },
  { id: 'final' },
];
