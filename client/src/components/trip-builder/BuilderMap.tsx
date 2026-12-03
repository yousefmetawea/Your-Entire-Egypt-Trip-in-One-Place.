import { lazy, Suspense } from 'react';
import type { Place, PlaceId, TripDay } from '../../types';
import { Skeleton } from '../ui/Skeleton';

export interface BuilderMapProps {
  day: TripDay;
  dayNumber: number;
  placesById: ReadonlyMap<PlaceId, Place>;
  selectedStopId?: string | null;
  onSelectStop?: (stopId: string) => void;
}

const LazyItineraryMap = lazy(() =>
  import('../map/ItineraryMap').then((m) => ({ default: m.ItineraryMap })),
);

export function BuilderMap(props: BuilderMapProps) {
  return (
    <Suspense fallback={<Skeleton className="h-[420px] w-full rounded-2xl lg:h-[560px]" />}>
      <LazyItineraryMap
        {...props}
        routeColor="#1f6b3f"
        alwaysInteractive
        heightClassName="h-[420px] lg:h-[560px]"
      />
    </Suspense>
  );
}
