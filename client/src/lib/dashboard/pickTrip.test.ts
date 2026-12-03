import { describe, expect, it } from 'vitest';
import { pickDefaultTripId } from './pickTrip';

const trips = [
  { id: 'a', status: 'upcoming' as const },
  { id: 'b', status: 'draft' as const },
  { id: 'c', status: 'active' as const },
];

describe('pickDefaultTripId', () => {
  it('opens the trip named in the link, even when others are active', () => {
    expect(pickDefaultTripId(trips, 'b')).toBe('b');
  });
  it('ignores a preferred id that does not exist', () => {
    expect(pickDefaultTripId(trips, 'zzz')).toBe('c');
  });
  it('falls back active, upcoming, draft, first', () => {
    expect(pickDefaultTripId(trips)).toBe('c');
    expect(pickDefaultTripId(trips.slice(0, 2))).toBe('a');
    expect(
      pickDefaultTripId([
        { id: 'x', status: 'draft' },
        { id: 'y', status: 'cancelled' },
      ]),
    ).toBe('x');
    expect(pickDefaultTripId([{ id: 'y', status: 'cancelled' }])).toBe('y');
    expect(pickDefaultTripId([])).toBeNull();
  });
});
