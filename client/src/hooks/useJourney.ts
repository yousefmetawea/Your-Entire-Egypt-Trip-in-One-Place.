import { useCallback, useEffect, useState } from 'react';
import type { Place, ReadyMadeTrip } from '../types';
import { isServiceError, services } from '../services';

export type JourneyLoadStatus = 'loading' | 'ready' | 'not-found' | 'error';

export interface JourneyResult {
  journey: ReadyMadeTrip | null;
  places: Place[];
  status: JourneyLoadStatus;
  retry: () => void;
}

interface State {
  id: string;
  journey: ReadyMadeTrip | null;
  places: Place[];
  status: JourneyLoadStatus;
}

export function useJourney(id: string): JourneyResult {
  const [state, setState] = useState<State>({ id, journey: null, places: [], status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const current: State = state.id === id ? state : { id, journey: null, places: [], status: 'loading' };

  useEffect(() => {
    let active = true;

    Promise.all([services.readyMadeTrips.getById(id), services.places.list()])
      .then(([journey, places]) => {
        if (active) setState({ id, journey, places, status: 'ready' });
      })
      .catch((error: unknown) => {
        if (!active) return;
        const status: JourneyLoadStatus = isServiceError(error) && error.code === 'NOT_FOUND' ? 'not-found' : 'error';
        setState({ id, journey: null, places: [], status });
      });

    return () => {
      active = false;
    };
  }, [attempt, id]);

  const retry = useCallback(() => {
    setState({ id, journey: null, places: [], status: 'loading' });
    setAttempt((n) => n + 1);
  }, [id]);

  return { journey: current.journey, places: current.places, status: current.status, retry };
}
