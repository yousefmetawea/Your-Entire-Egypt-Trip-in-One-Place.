import { describe, expect, it } from 'vitest';
import type { Place, Trip } from '../../types';
import { computeTripSnapshot } from './tripSnapshot';

const place = (id: string, lat: number, lng: number, name = id): Place =>
  ({
    id,
    name: { en: name, ar: `${name}-ar` },
    location: { lat, lng },
    images: [],
  }) as unknown as Place;

const cost = (amount: number) => ({
  amount,
  currency: 'EGP' as const,
  isEstimated: true,
  priceUpdatedAt: '2026-01-01',
});

function trip(partial: Partial<Trip>): Trip {
  return {
    id: 't',
    userId: 'u',
    title: 'T',
    startDate: '2026-12-10',
    endDate: '2026-12-11',
    travelers: 2,
    budget: null,
    interests: [],
    preferences: {},
    status: 'draft',
    days: [],
    accommodationId: null,
    savedPlaceIds: [],
    isDemo: false,
    ...partial,
  } as Trip;
}

const act = (
  id: string,
  order: number,
  source: Trip['days'][0]['activities'][0]['source'],
  extra = {},
) => ({
  id,
  source,
  startTime: null,
  durationMin: null,
  travelMin: null,
  estimatedCost: null,
  order,
  ...extra,
});

const places = new Map([
  ['giza', place('giza', 29.97, 31.13, 'Pyramids')],
  ['luxor', place('luxor', 25.7, 32.64, 'Karnak')],
]);

describe('computeTripSnapshot', () => {
  it('hides everything the trip does not hold', () => {
    const s = computeTripSnapshot(
      trip({ days: [{ id: 'd1', date: '2026-12-10', activities: [] }] }),
      places,
    );
    expect(s).toEqual({
      durationDays: 1,
      placeCount: 0,
      budget: null,
      startCityId: null,
      firstStop: null,
    });
  });

  it('uses the first activity by order, with its day and time', () => {
    const s = computeTripSnapshot(
      trip({
        days: [
          { id: 'd1', date: '2026-12-10', activities: [] },
          {
            id: 'd2',
            date: '2026-12-11',
            activities: [
              act('b', 1, { type: 'place', placeId: 'luxor' }),
              act('a', 0, { type: 'place', placeId: 'giza' }, { startTime: '09:00' }),
            ],
          },
        ],
      }),
      places,
    );
    expect(s.firstStop).toEqual({
      dayNumber: 2,
      name: { en: 'Pyramids', ar: 'Pyramids-ar' },
      startTime: '09:00',
    });
    expect(s.startCityId).toBe('cairo');
    expect(s.placeCount).toBe(2);
    expect(s.durationDays).toBe(2);
  });

  it('does not substitute a later stop when the first one cannot be named', () => {
    const s = computeTripSnapshot(
      trip({
        days: [
          {
            id: 'd1',
            date: '2026-12-10',
            activities: [
              act('a', 0, { type: 'place', placeId: 'missing' }),
              act('b', 1, { type: 'place', placeId: 'luxor' }),
            ],
          },
        ],
      }),
      places,
    );
    expect(s.firstStop).toBeNull();
    expect(s.startCityId).toBe('luxor');
  });

  it('prefers the set budget, else falls back to estimated costs, never invents one', () => {
    const days = [
      {
        id: 'd1',
        date: '2026-12-10',
        activities: [
          act('a', 0, { type: 'custom', title: 'Dinner' }, { estimatedCost: cost(100) }),
        ],
      },
    ];
    expect(
      computeTripSnapshot(trip({ days, budget: { amount: 5000, currency: 'EGP' } }), places).budget,
    ).toEqual({
      kind: 'budget',
      amounts: [{ amount: 5000, currency: 'EGP' }],
    });
    expect(computeTripSnapshot(trip({ days }), places).budget).toEqual({
      kind: 'estimate',
      amounts: [{ amount: 200, currency: 'EGP' }],
    });
    expect(
      computeTripSnapshot(trip({ days: [{ ...days[0], activities: [] }] }), places).budget,
    ).toBeNull();
  });
});
