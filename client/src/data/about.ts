/**
 * Everything personal on the About page lives here.
 * Edit this one file, nothing else. Values that start with "TODO" are shown on the
 * page as an obvious dashed placeholder, so nothing made-up ever goes live.
 */
export type AboutLinkId = 'github' | 'project' | 'email' | 'linkedin';

export interface AboutLink {
  id: AboutLinkId;
  labelKey: string;
  href: string;
  /** Shown next to the little hand-drawn arrow, e.g. "github.com/yousefmetawea". */
  display: string;
  /** Which bright accent the annotation and the chip use. */
  tone: 'lichen' | 'pony' | 'tang' | 'lapis';
}

export interface StackChip {
  label: string;
  tone: 'lichen' | 'pony' | 'tang' | 'lapis' | 'salmon' | 'mustard' | 'mint';
}

export interface OssItem {
  repo: string;
  url: string;
  title: string;
  /** Merged or open, written out. */
  state: string;
  date: string;
}

export const about = {
  name: 'Yousef Hazem',
  githubUsername: 'yousefmetawea',
  /** His real GitHub profile photo, used as the portrait. */
  avatarUrl: 'https://github.com/yousefmetawea.png?size=400',
  /** The name line under the title, one chip per tool. */
  stack: {
    front: [
      { label: 'React', tone: 'lichen' },
      { label: 'TypeScript', tone: 'lapis' },
      { label: 'Tailwind', tone: 'mint' },
    ] as StackChip[],
    back: [
      { label: 'Express', tone: 'tang' },
      { label: 'MongoDB', tone: 'salmon' },
      { label: 'JWT', tone: 'mustard' },
    ] as StackChip[],
  },
  links: [
    {
      id: 'github',
      labelKey: 'about.links.github',
      href: 'https://github.com/yousefmetawea',
      display: 'github.com/yousefmetawea',
      tone: 'lapis',
    },
    {
      id: 'project',
      labelKey: 'about.links.project',
      href: 'https://your-entire-egypt-trip-in-one-place-eight.vercel.app',
      display: 'your-entire-egypt-trip…vercel.app',
      tone: 'tang',
    },
    {
      id: 'email',
      labelKey: 'about.links.email',
      // TODO: replace with your real email.
      href: 'mailto:TODO',
      display: 'TODO: your email',
      tone: 'pony',
    },
    {
      id: 'linkedin',
      labelKey: 'about.links.linkedin',
      // TODO: replace with your LinkedIn profile URL.
      href: 'TODO',
      display: 'TODO: your LinkedIn',
      tone: 'lichen',
    },
  ] satisfies AboutLink[],
  /** Real, merged work outside his own repositories. Nothing here is invented. */
  oss: [
    {
      repo: 'mnemosyne-systems/cisys',
      url: 'https://github.com/mnemosyne-systems/cisys/pull/148',
      title: 'Add an Arabic translation with right-to-left layout',
      state: 'merged',
      date: 'Nov 25, 2026',
    },
  ] satisfies OssItem[],
  /** TODO: your city, if you want it public. Empty string hides it. */
  location: 'TODO: your city',
  /** TODO: university, track, or anything you want to show. Empty string hides it. */
  education: 'TODO: your university',
  /** TODO: what you are open to right now, e.g. "full-stack roles, remote". */
  availability: 'TODO: what you are open to',
} as const;

export function isPlaceholder(value: string): boolean {
  return value.toUpperCase().includes('TODO');
}

export function placeholderLabel(value: string): string {
  return value.replace(/^\s*TODO:?\s*/i, '');
}
