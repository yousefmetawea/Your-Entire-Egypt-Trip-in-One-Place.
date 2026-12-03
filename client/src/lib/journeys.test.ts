import { describe, expect, it } from 'vitest';
import type { Place, ReadyMadeTrip } from '../types';
import { seedPlaces } from '../services/mock/seed/places';
import { seedReadyMadeTrips } from '../services/mock/seed/readyMadeTrips';
import { addDaysToIso, applyJourneyActivities, buildJourneyTripPlan, countJourneyStops } from './journeys';

const places = seedPlaces as readonly Place[];

describe('journeys', () => {
  it('adds days across month boundaries', () => {
    expect(addDaysToIso('2026-01-30', 3)).toBe('2026-02-02');
  });

  it('counts stops, not days', () => {
    const trip = seedReadyMadeTrips[0] as ReadyMadeTrip;
    expect(countJourneyStops(trip)).toBe(trip.days.reduce((n, d) => n + d.placeIds.length, 0));
    expect(countJourneyStops(trip)).toBeGreaterThan(trip.days.length - 1);
  });

  it('points every ready-made journey stop at a real catalog place', () => {
    for (const journey of seedReadyMadeTrips) {
      const plan = buildJourneyTripPlan(journey, places, { title: 't', startDate: '2026-03-01', travelers: 2 });
      expect(plan.missingPlaceIds).toEqual([]);
      expect(plan.activities).toHaveLength(journey.durationDays);
    }
  });

  it('builds an editable trip plan with one date per journey day', () => {
    const journey = seedReadyMadeTrips[0] as ReadyMadeTrip;
    const plan = buildJourneyTripPlan(journey, places, { title: 'Mine', startDate: '2026-03-01', travelers: 3 });
    expect(plan.input.endDate).toBe(addDaysToIso('2026-03-01', journey.durationDays - 1));
    expect(plan.input.travelers).toBe(3);
    const first = plan.activities[0][0];
    expect(first.source).toEqual({ type: 'place', placeId: journey.days[0].placeIds[0] });
    expect(first.order).toBe(0);
    const days = applyJourneyActivities(
      plan.activities.map((_, i) => ({ id: `d${i}`, date: addDaysToIso('2026-03-01', i), activities: [] })),
      plan.activities,
    );
    expect(days[0].activities).toHaveLength(journey.days[0].placeIds.length);
  });

  it('skips and reports places missing from the catalog', () => {
    const journey: ReadyMadeTrip = { ...(seedReadyMadeTrips[0] as ReadyMadeTrip), days: [{ dayNumber: 1, placeIds: ['place_nope'] }], durationDays: 1 };
    const plan = buildJourneyTripPlan(journey, places, { title: 't', startDate: '2026-03-01', travelers: 1 });
    expect(plan.missingPlaceIds).toEqual(['place_nope']);
    expect(plan.activities[0]).toEqual([]);
  });
});
