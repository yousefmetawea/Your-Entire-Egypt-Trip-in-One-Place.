import type { AiBudget, AiCategory, AiDay } from '../../../ai-api/contract';
import type { IsoDate, Place, Trip, TripDay } from '../../types';
import type { CreateTripInput } from '../../services/contracts';
import { getTodayIsoDate } from '../date';
import { SUGGESTED_START_TIMES } from '../planner/options';
import { services } from '../../services';

export const PENDING_AI_PLAN_KEY = 'yt.ai-plan.pending';

export interface PendingAiPlan {
  source: 'ai' | 'fallback';
  summary: string;
  days: AiDay[];
  warnings: string[];
  startDate: IsoDate;
}

export function addDaysToIso(date: IsoDate, days: number): IsoDate {
  const next = new Date(`${date}T00:00:00Z`);
  next.setUTCDate(next.getUTCDate() + days);
  return next.toISOString().slice(0, 10);
}

/** First day offered when saving: tomorrow, in the visitor's local calendar. */
export function defaultAiStartDate(now = new Date()): IsoDate {
  return addDaysToIso(getTodayIsoDate(now), 1);
}

/** Turns the plan's days into trip days dated from startDate. Unknown places are skipped. */
export function buildTripDays(
  planDays: readonly AiDay[],
  startDate: IsoDate,
  placesById: ReadonlyMap<string, Place>,
): TripDay[] {
  return planDays.map((planDay, dayIndex) => {
    const date = addDaysToIso(startDate, dayIndex);
    const seen = new Set<string>();
    const places: Place[] = [];

    for (const stop of planDay.stops) {
      const place = placesById.get(stop.placeId);
      if (place && !seen.has(place.id)) {
        seen.add(place.id);
        places.push(place);
      }
    }

    return {
      id: `day-${date}`,
      date,
      activities: places.map((place, index) => ({
        id: `activity-${date}-${place.id}`,
        source: { type: 'place' as const, placeId: place.id },
        startTime:
          SUGGESTED_START_TIMES[index] ?? SUGGESTED_START_TIMES[SUGGESTED_START_TIMES.length - 1],
        durationMin: place.avgVisitMinutes,
        travelMin: null,
        // A ticket price in a saved plan is always an estimate.
        estimatedCost: place.ticketPrice ? { ...place.ticketPrice, isEstimated: true } : null,
        order: index,
      })),
    };
  });
}

export interface SaveAiPlanInput {
  title: string;
  planDays: readonly AiDay[];
  startDate: IsoDate;
  budget: AiBudget;
  interests: readonly AiCategory[];
  placesById: ReadonlyMap<string, Place>;
}

/**
 * Saves an AI plan as a draft trip. If the itinerary cannot be stored after the trip was
 * created, the empty trip is removed so no half-saved draft is left behind.
 */
export async function saveAiPlanAsTrip(input: SaveAiPlanInput): Promise<Trip> {
  const days = buildTripDays(input.planDays, input.startDate, input.placesById);
  const hasActivities = days.some((day) => day.activities.length > 0);

  if (!hasActivities) {
    throw new RangeError('The plan has no known places to save.');
  }

  const createInput: CreateTripInput = {
    title: input.title,
    startDate: days[0].date,
    endDate: days[days.length - 1].date,
    travelers: 1,
    budgetTier: input.budget,
    interests: [...input.interests],
    preferences: {},
  };

  const created = await services.trips.create(createInput);

  try {
    return await services.trips.saveItinerary(created.id, { title: input.title, days });
  } catch (error) {
    await services.trips.remove(created.id).catch(() => undefined);
    throw error;
  }
}

/** Reads a plan kept before sign-in. It does not remove it; call clearPendingAiPlan afterwards. */
export function readPendingAiPlan(): PendingAiPlan | null {
  try {
    const raw = window.sessionStorage.getItem(PENDING_AI_PLAN_KEY);
    if (!raw) return null;
    const pending = JSON.parse(raw) as Partial<PendingAiPlan>;
    if (!Array.isArray(pending.days) || pending.days.length === 0) return null;
    return {
      source: pending.source === 'fallback' ? 'fallback' : 'ai',
      summary: typeof pending.summary === 'string' ? pending.summary : '',
      days: pending.days,
      warnings: Array.isArray(pending.warnings) ? pending.warnings : [],
      startDate:
        typeof pending.startDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(pending.startDate)
          ? pending.startDate
          : defaultAiStartDate(),
    };
  } catch {
    return null;
  }
}

export function clearPendingAiPlan(): void {
  try {
    window.sessionStorage.removeItem(PENDING_AI_PLAN_KEY);
  } catch {
    // Nothing to clear.
  }
}
