import type { CreateTripInput } from '../services/contracts';
import type { IsoDate, Place, PlaceCategory, ReadyMadeTrip, TripActivity, TripDay } from '../types';
import { SUGGESTED_START_TIMES } from './planner/options';

const DAY_IN_MS = 24 * 60 * 60 * 1000;

export function addDaysToIso(date: IsoDate, days: number): IsoDate {
  return new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY_IN_MS).toISOString().slice(0, 10);
}

/** Total place stops across every day of a ready-made journey. */
export function countJourneyStops(journey: Pick<ReadyMadeTrip, 'days'>): number {
  return journey.days.reduce((total, day) => total + day.placeIds.length, 0);
}

export interface JourneyTripPlan {
  input: CreateTripInput;
  /** One entry per journey day, in order. Only places that exist in the catalog are included. */
  activities: TripActivity[][];
  missingPlaceIds: string[];
}

function createActivity(place: Place, date: IsoDate, index: number): TripActivity {
  return {
    id: `activity-${date}-${place.id}`,
    source: { type: 'place', placeId: place.id },
    startTime: SUGGESTED_START_TIMES[index] ?? SUGGESTED_START_TIMES[SUGGESTED_START_TIMES.length - 1],
    durationMin: place.avgVisitMinutes,
    travelMin: null,
    estimatedCost: place.ticketPrice ? { ...place.ticketPrice, isEstimated: true } : null,
    order: index,
  };
}

/**
 * Turns a ready-made journey into the input for a normal, editable trip. Uses only the journey's own
 * day order and the catalog's place data. Nothing is invented: no times beyond the planner's suggested
 * start slots, and costs come from the place's own estimated ticket price when it has one.
 */
export function buildJourneyTripPlan(
  journey: ReadyMadeTrip,
  places: readonly Place[],
  options: { title: string; startDate: IsoDate; travelers: number },
): JourneyTripPlan {
  const byId = new Map(places.map((place) => [place.id, place]));
  const missingPlaceIds: string[] = [];
  const dayCount = Math.max(journey.durationDays || 0, journey.days.length, 1);
  const interests = new Set<PlaceCategory>();

  const activities: TripActivity[][] = Array.from({ length: dayCount }, (_, index) => {
    const date = addDaysToIso(options.startDate, index);
    const day = journey.days.find((entry) => entry.dayNumber === index + 1);
    const result: TripActivity[] = [];

    for (const placeId of day?.placeIds ?? []) {
      const place = byId.get(placeId);

      if (!place) {
        missingPlaceIds.push(placeId);
        continue;
      }

      interests.add(place.category);
      result.push(createActivity(place, date, result.length));
    }

    return result;
  });

  return {
    input: {
      title: options.title,
      startDate: options.startDate,
      endDate: addDaysToIso(options.startDate, dayCount - 1),
      travelers: options.travelers,
      interests: [...interests],
      preferences: { accommodationType: 'any', transportType: 'any' },
    },
    activities,
    missingPlaceIds,
  };
}

export function applyJourneyActivities(days: readonly TripDay[], activities: readonly TripActivity[][]): TripDay[] {
  return days.map((day, index) => ({ ...day, activities: activities[index] ?? [] }));
}
