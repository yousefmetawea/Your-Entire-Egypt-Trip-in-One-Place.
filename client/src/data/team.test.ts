import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import en from '../i18n/locales/en.json';
import ar from '../i18n/locales/ar.json';
import { DISCIPLINES, JOURNEY, PROJECT_SHOTS, TEAM } from './team';

type Tree = { [key: string]: string | Tree };
const lookup = (tree: Tree, path: string): unknown =>
  path.split('.').reduce<unknown>((node, key) => (node as Tree | undefined)?.[key], tree);

describe('team data', () => {
  it('has five unique members with names and roles in both languages', () => {
    expect(TEAM).toHaveLength(5);
    expect(new Set(TEAM.map((m) => m.id)).size).toBe(5);
    for (const member of TEAM) {
      for (const field of [member.name, member.role]) {
        expect(field.en.trim()).not.toBe('');
        expect(field.ar.trim()).not.toBe('');
      }
    }
  });

  it('gives every member their own portrait with the right alt kind', () => {
    const photos = TEAM.map((m) => m.photo);
    expect(photos.every(Boolean)).toBe(true);
    expect(new Set(photos.map((p) => p?.src)).size).toBe(5);
    expect(TEAM.map((m) => [m.id, m.photo?.kind])).toEqual([
      ['yousef-metawea', 'photo'],
      ['habiba-hatem', 'photo'],
      ['reem-sabry', 'avatar'],
      ['kholoud-mohamed', 'avatar'],
      ['abdelrahman-mustafa', 'photo'],
    ]);
  });

  it('uses the confirmed names and role lines', () => {
    expect(TEAM[0]?.name).toEqual({ en: 'Yousef Metawea', ar: 'يوسف مطاوع' });
    expect(TEAM.map((m) => m.role.en)).toEqual([
      'Team Leader & Full Stack Developer',
      'Backend',
      'Front-end',
      'UI/UX',
      'Project Planning & Management Specialist',
    ]);
  });

  it('shows the open source badge on the team leader only', () => {
    expect(TEAM.filter((m) => m.badge).map((m) => m.id)).toEqual(['yousef-metawea']);
    expect(TEAM[0]?.badge?.en).toBe('Open Source Contributor');
    expect(TEAM[0]?.badge?.ar.trim()).not.toBe('');
  });

  it('shows social links on the team leader only', () => {
    expect(TEAM.filter((m) => m.links).map((m) => m.id)).toEqual(['yousef-metawea']);
    expect(TEAM[0]?.links).toEqual({
      linkedin: 'https://www.linkedin.com/in/yousef-metawea-bb0603322',
      github: 'https://github.com/yousefmetawea',
    });
  });

  it('ships portrait files in both sizes and no old name spelling or placeholder wording', () => {
    for (const m of TEAM) {
      const src = m.photo?.src ?? '';
      expect(existsSync(`public${src}`), src).toBe(true);
      expect(existsSync(`public${src.replace('.jpg', '-320.jpg')}`), src).toBe(true);
    }
    const text = JSON.stringify([TEAM, en.team, ar.team]);
    expect(text).not.toMatch(/متولي|placeholder|pending|مؤقت/i);
  });

  it('lists the journey steps in order, with no dates or completion claims', () => {
    expect(JOURNEY.map((s) => s.id)).toEqual([
      'idea',
      'research',
      'design',
      'frontend',
      'backend',
      'ai',
      'final',
    ]);
    expect(JOURNEY.every((s) => Object.keys(s).join() === 'id')).toBe(true);
  });

  it('has every translation key the page uses, in both languages', () => {
    const keys = [
      ...[
        'heroTitle',
        'heroText',
        'beyondTitle',
        'builtTitle',
        'finalTitle',
        'finalText',
        'finalCta',
        'journeyTitle',
      ].map((k) => `team.${k}`),
      ...DISCIPLINES.map((d) => `team.disciplines.${d}`),
      ...JOURNEY.map((s) => `team.journey.${s.id}`),
      ...PROJECT_SHOTS.map((s) => `team.shot.${s.id}`),
      'nav.team',
      'team.avatarAlt',
      'team.photoAlt',
      'team.linkedinLabel',
      'team.githubLabel',
    ];
    for (const key of keys) {
      expect(lookup(en as Tree, key), `en ${key}`).toBeTypeOf('string');
      expect(lookup(ar as Tree, key), `ar ${key}`).toBeTypeOf('string');
    }
  });
});
