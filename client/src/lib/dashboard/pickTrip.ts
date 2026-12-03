import type { Trip } from '../../types';

/**
 * Which trip My Trip opens on. A trip named in the link (for example the one the
 * planner just generated) wins when it exists; otherwise active, upcoming, draft,
 * then the first trip.
 */
export function pickDefaultTripId(
  trips: readonly Pick<Trip, 'id' | 'status'>[],
  preferredId: string | null = null,
): string | null {
  if (preferredId && trips.some((t) => t.id === preferredId)) return preferredId;
  return (
    trips.find((t) => t.status === 'active')?.id ??
    trips.find((t) => t.status === 'upcoming')?.id ??
    trips.find((t) => t.status === 'draft')?.id ??
    trips[0]?.id ??
    null
  );
}
