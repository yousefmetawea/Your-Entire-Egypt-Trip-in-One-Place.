import type { CurrencyCode, Money, Place, PlaceId, Trip } from '../../types';
import { nearestRouteCityId, type RouteCityId } from '../planner/routeMap';
import { summarizeItinerary } from './summary';

export interface SnapshotFirstStop {
  /** 1-based position of the day in the trip. */
  dayNumber: number;
  name: { en: string; ar?: string };
  startTime: string | null;
}

export type SnapshotBudget =
  { kind: 'budget'; amounts: Money[] } | { kind: 'estimate'; amounts: Money[] };

export interface TripSnapshot {
  durationDays: number;
  placeCount: number;
  budget: SnapshotBudget | null;
  startCityId: RouteCityId | null;
  firstStop: SnapshotFirstStop | null;
}

function toMoney(amount: number, currency: CurrencyCode): Money {
  return { amount, currency };
}

/**
 * Facts for the Trip Snapshot panel, taken from the trip only. Anything the trip does not
 * hold is null so the panel can hide it instead of inventing a value.
 */
export function computeTripSnapshot(
  trip: Trip,
  placesById: ReadonlyMap<PlaceId, Place>,
): TripSnapshot {
  const summary = summarizeItinerary(trip);

  let budget: SnapshotBudget | null = null;
  if (trip.budget && trip.budget.amount > 0) {
    budget = { kind: 'budget', amounts: [toMoney(trip.budget.amount, trip.budget.currency)] };
  } else if (summary.costs.length > 0) {
    budget = {
      kind: 'estimate',
      amounts: summary.costs.map((cost) => toMoney(cost.groupTotal, cost.currency)),
    };
  }

  const stops = trip.days.flatMap((day, dayIndex) =>
    [...day.activities]
      .sort((a, b) => a.order - b.order)
      .map((activity) => ({
        activity,
        dayNumber: dayIndex + 1,
        place:
          activity.source.type === 'place' ? placesById.get(activity.source.placeId) : undefined,
      })),
  );

  // The first stop is strictly the first activity of the itinerary; hidden if it cannot be named.
  let firstStop: SnapshotFirstStop | null = null;
  const first = stops[0];
  if (first) {
    const name =
      first.activity.source.type === 'custom'
        ? { en: first.activity.source.title }
        : first.place
          ? { en: first.place.name.en, ar: first.place.name.ar }
          : null;
    if (name) {
      firstStop = { dayNumber: first.dayNumber, name, startTime: first.activity.startTime };
    }
  }

  // Starting destination: where the earliest stop with a known location is.
  const located = stops.find((stop) => stop.place?.location)?.place?.location ?? null;
  const startCityId = located ? nearestRouteCityId(located.lat, located.lng) : null;

  return {
    durationDays: trip.days.length,
    placeCount: summary.placeCount,
    budget,
    startCityId,
    firstStop,
  };
}
