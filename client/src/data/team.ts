/**
 * Single source of truth for the /team page. Edit this file to change the team.
 *
 * Portraits
 * - Drop the image in client/public/images/team/ and set `photo` to its base path, e.g.
 *   photo: { src: '/images/team/habiba-hatem.jpg', srcSet: '/images/team/habiba-hatem-320.jpg 320w, /images/team/habiba-hatem.jpg 960w' }
 * - Members without `photo` fall back to a simple initials tile.
 * - Crop is handled in CSS (4:5, `focus` sets the focal point), so any aspect ratio works.
 *
 * Roles
 * - Yousef's role is real. The other four roles are PLACEHOLDERS approved by the project owner
 *   until the team confirms the real ones. `roleIsPlaceholder` is only a marker for developers.
 *
 * Optional fields: `bio` and `skills` (each { en, ar }). They are left out on purpose until real
 * content exists, and the page simply omits them.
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
  /** True for the shared temporary image. Rendered crisp (pixel art) with a placeholder description. */
  placeholder?: boolean;
}

export interface TeamMember {
  id: string;
  name: Localized;
  role: Localized;
  roleIsPlaceholder?: boolean;
  photo?: TeamPhoto;
  bio?: Localized;
  skills?: readonly string[];
}

/**
 * Shared temporary portrait (pixel-art cat supplied by the project owner) for members without a real
 * photo. To swap in a real photo, replace that member's `photo` with its own entry (placeholder omitted).
 */
const placeholderPhoto = (focus: string): TeamPhoto => ({
  src: '/images/team/placeholder-cat.jpg',
  focus,
  placeholder: true,
});

export const TEAM: readonly TeamMember[] = [
  {
    id: 'yousef-metawea',
    name: { en: 'Yousef Metawea', ar: 'يوسف متولي' },
    role: { en: 'Team Lead & Full Stack Developer', ar: 'قائد الفريق ومطوّر Full Stack' },
    photo: {
      src: '/images/team/yousef-hazem.jpg',
      srcSet: '/images/team/yousef-hazem-320.jpg 320w, /images/team/yousef-hazem.jpg 560w',
      focus: '50% 24%',
    },
  },
  {
    id: 'habiba-hatem',
    name: { en: 'Habiba Hatem', ar: 'حبيبة حاتم' },
    role: { en: 'UI/UX Designer', ar: 'مصمّمة UI/UX' },
    roleIsPlaceholder: true,
    photo: placeholderPhoto('50% 38%'),
  },
  {
    id: 'reem-sabry',
    name: { en: 'Reem Sabry', ar: 'ريم صبري' },
    role: { en: 'Frontend Developer', ar: 'مطوّرة واجهات أمامية' },
    roleIsPlaceholder: true,
    photo: placeholderPhoto('50% 40%'),
  },
  {
    id: 'kholoud-mohamed',
    name: { en: 'Kholoud Mohamed', ar: 'خلود محمد' },
    role: { en: 'Backend Developer', ar: 'مطوّرة Backend' },
    roleIsPlaceholder: true,
    photo: placeholderPhoto('50% 42%'),
  },
  {
    id: 'abdelrahman-mustafa',
    name: { en: 'Abdelrahman Mustafa', ar: 'عبد الرحمن مصطفى' },
    role: { en: 'QA & Content', ar: 'ضمان الجودة والمحتوى' },
    roleIsPlaceholder: true,
    photo: placeholderPhoto('50% 40%'),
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
