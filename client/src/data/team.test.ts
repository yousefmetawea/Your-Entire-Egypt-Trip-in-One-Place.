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

  it('maps the only real portrait to its owner and gives the rest the shared temporary image', () => {
    const real = TEAM.filter((m) => m.photo && !m.photo.placeholder);
    expect(real.map((m) => m.id)).toEqual(['yousef-metawea']);
    expect(real[0]?.photo?.src).toBe('/images/team/yousef-hazem.jpg');
    const temp = TEAM.filter((m) => m.photo?.placeholder);
    expect(temp).toHaveLength(4);
    expect(new Set(temp.map((m) => m.photo?.src))).toEqual(new Set(['/images/team/placeholder-cat.jpg']));
  });

  it('marks every role except the team lead as a placeholder', () => {
    expect(TEAM.filter((m) => m.roleIsPlaceholder).map((m) => m.id)).toEqual(TEAM.slice(1).map((m) => m.id));
  });

  it('lists the journey steps in order, with no dates or completion claims', () => {
    expect(JOURNEY.map((s) => s.id)).toEqual(['idea', 'research', 'design', 'frontend', 'backend', 'ai', 'final']);
    expect(JOURNEY.every((s) => Object.keys(s).join() === 'id')).toBe(true);
  });

  it('has every translation key the page uses, in both languages', () => {
    const keys = [
      ...['heroTitle', 'heroText', 'beyondTitle', 'builtTitle', 'finalTitle', 'finalText', 'finalCta', 'journeyTitle'].map((k) => `team.${k}`),
      ...DISCIPLINES.map((d) => `team.disciplines.${d}`),
      ...JOURNEY.map((s) => `team.journey.${s.id}`),
      ...PROJECT_SHOTS.map((s) => `team.shot.${s.id}`),
      'nav.team',
    ];
    for (const key of keys) {
      expect(lookup(en as Tree, key), `en ${key}`).toBeTypeOf('string');
      expect(lookup(ar as Tree, key), `ar ${key}`).toBeTypeOf('string');
    }
  });
});
