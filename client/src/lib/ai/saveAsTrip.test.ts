import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Trip } from '../../types';
import { seedPlaces } from '../../services/mock/seed/places';

const create = vi.fn();
const saveItinerary = vi.fn();
const remove = vi.fn();

vi.mock('../../services', () => ({
  services: {
    trips: {
      create: (input: unknown) => create(input),
      saveItinerary: (id: string, input: unknown) => saveItinerary(id, input),
      remove: (id: string) => remove(id),
    },
  },
}));

const {
  PENDING_AI_PLAN_KEY,
  addDaysToIso,
  buildTripDays,
  clearPendingAiPlan,
  defaultAiStartDate,
  readPendingAiPlan,
  saveAiPlanAsTrip,
} = await import('./saveAsTrip');

const placesById = new Map(seedPlaces.map((place) => [place.id, place] as const));
const [first, second, third] = seedPlaces;
const planDays = [
  {
    day: 1,
    title: 'One',
    stops: [
      { placeId: first!.id, why: '' },
      { placeId: 'unknown-place', why: '' },
      { placeId: first!.id, why: '' },
      { placeId: second!.id, why: '' },
    ],
  },
  { day: 2, title: 'Two', stops: [{ placeId: third!.id, why: '' }] },
];

describe('AI plan to trip', () => {
  beforeEach(() => {
    create.mockReset();
    saveItinerary.mockReset();
    remove.mockReset();
  });

  it('adds days across month ends', () => {
    expect(addDaysToIso('2026-12-31', 1)).toBe('2027-01-01');
    expect(defaultAiStartDate(new Date(2026, 11, 4, 12))).toBe('2026-12-05');
  });

  it('marks every saved activity cost as an estimate', () => {
    const days = buildTripDays(planDays, '2026-12-10', placesById);
    const costs = days.flatMap((day) => day.activities.map((a) => a.estimatedCost));

    expect(costs.length).toBeGreaterThan(0);
    for (const cost of costs) {
      if (cost) expect(cost.isEstimated).toBe(true);
    }
  });

  it('dates the days, skips unknown and repeated places and keeps order', () => {
    const days = buildTripDays(planDays, '2026-12-10', placesById);

    expect(days.map((day) => day.date)).toEqual(['2026-12-10', '2026-12-11']);
    expect(days[0]!.activities.map((a) => a.order)).toEqual([0, 1]);
    expect(
      days[0]!.activities.map((a) => (a.source.type === 'place' ? a.source.placeId : '')),
    ).toEqual([first!.id, second!.id]);
    expect(days[0]!.activities[0]!.startTime).toBe('09:00');
    expect(days[1]!.activities).toHaveLength(1);
  });

  it('creates the trip, saves the itinerary and returns the saved trip', async () => {
    create.mockResolvedValue({ id: 'trip_1' } as Trip);
    saveItinerary.mockResolvedValue({ id: 'trip_1', title: 'My AI trip' } as Trip);

    const trip = await saveAiPlanAsTrip({
      title: 'My AI trip',
      planDays,
      startDate: '2026-12-10',
      budget: 'balanced',
      interests: ['history'],
      placesById,
    });

    expect(trip.id).toBe('trip_1');
    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({
        startDate: '2026-12-10',
        endDate: '2026-12-11',
        budgetTier: 'balanced',
        interests: ['history'],
      }),
    );
    expect(saveItinerary).toHaveBeenCalledWith(
      'trip_1',
      expect.objectContaining({ title: 'My AI trip' }),
    );
    expect(remove).not.toHaveBeenCalled();
  });

  it('removes the empty trip when the itinerary cannot be saved', async () => {
    create.mockResolvedValue({ id: 'trip_2' } as Trip);
    saveItinerary.mockRejectedValue(new Error('down'));
    remove.mockResolvedValue(undefined);

    await expect(
      saveAiPlanAsTrip({
        title: 'My AI trip',
        planDays,
        startDate: '2026-12-10',
        budget: 'balanced',
        interests: [],
        placesById,
      }),
    ).rejects.toThrow('down');
    expect(remove).toHaveBeenCalledWith('trip_2');
  });

  it('refuses a plan with no known places before creating anything', async () => {
    await expect(
      saveAiPlanAsTrip({
        title: 'x',
        planDays: [{ day: 1, title: '', stops: [{ placeId: 'nope', why: '' }] }],
        startDate: '2026-12-10',
        budget: 'balanced',
        interests: [],
        placesById,
      }),
    ).rejects.toThrow(RangeError);
    expect(create).not.toHaveBeenCalled();
  });

  it('reads a plan kept before sign-in and clears it on request', () => {
    const store = new Map<string, string>();
    vi.stubGlobal('window', {
      sessionStorage: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => void store.set(key, value),
        removeItem: (key: string) => void store.delete(key),
      },
    });

    expect(readPendingAiPlan()).toBeNull();
    store.set(
      PENDING_AI_PLAN_KEY,
      JSON.stringify({ source: 'ai', days: planDays, startDate: '2026-12-10' }),
    );
    const pending = readPendingAiPlan();
    expect(pending?.days).toHaveLength(2);
    expect(pending?.startDate).toBe('2026-12-10');
    expect(store.has(PENDING_AI_PLAN_KEY)).toBe(true);

    clearPendingAiPlan();
    expect(readPendingAiPlan()).toBeNull();

    store.set(PENDING_AI_PLAN_KEY, '{not json');
    expect(readPendingAiPlan()).toBeNull();
    vi.unstubAllGlobals();
  });
});
