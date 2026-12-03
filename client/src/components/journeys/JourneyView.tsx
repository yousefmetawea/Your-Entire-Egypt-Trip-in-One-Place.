import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { AppLink } from '../../app/AppLink';
import { useAuth } from '../../context/useAuth';
import { getAreaLabelKey, getCategoryLabelKey, getDurationLabel } from '../../lib/catalog';
import { getTodayIsoDate, isIsoDate } from '../../lib/date';
import { applyJourneyActivities, buildJourneyTripPlan, countJourneyStops } from '../../lib/journeys';
import { dataSource, isServiceError, services } from '../../services';
import type { Place, ReadyMadeTrip } from '../../types';
import { PlaceMedia } from '../places/PlaceMedia';
import { Button, ButtonLink } from '../ui/Button';
import { Container } from '../ui/Container';
import { Input } from '../ui/Input';
import { Section } from '../ui/Section';
import { ArrowRightIcon, CalendarIcon, ClockIcon, MapPinIcon } from '../ui/icons';

export interface JourneyViewProps {
  journey: ReadyMadeTrip;
  places: readonly Place[];
  focusCustomize?: boolean;
}

export function JourneyView({ journey, places, focusCustomize = false }: JourneyViewProps) {
  const { t, i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const navigate = useNavigate();
  const { user } = useAuth();
  const panelRef = useRef<HTMLElement | null>(null);
  const [startDate, setStartDate] = useState(() => getTodayIsoDate());
  const [travelers, setTravelers] = useState('1');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const byId = useMemo(() => new Map(places.map((place) => [place.id, place])), [places]);
  const title = isAr && journey.title.ar ? journey.title.ar : journey.title.en;
  const description = isAr && journey.description?.ar ? journey.description.ar : journey.description?.en;
  const dayCount = Math.max(journey.durationDays || 0, journey.days.length);
  const stopCount = countJourneyStops(journey);
  const cover = journey.images?.[0];

  useEffect(() => {
    if (!focusCustomize) return;
    panelRef.current?.scrollIntoView({ block: 'center' });
    document.getElementById('journey-start-date')?.focus({ preventScroll: true });
  }, [focusCustomize]);

  async function customize(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const count = Number(travelers);

    if (!isIsoDate(startDate)) {
      setError(t('journey.customize.errorDate'));
      return;
    }

    if (!Number.isInteger(count) || count < 1 || count > 20) {
      setError(t('journey.customize.errorTravelers'));
      return;
    }

    if (dataSource === 'api' && !user) {
      void navigate('/login', { state: { from: `/journeys/${journey.id}?customize=1` } });
      return;
    }

    setBusy(true);

    try {
      const plan = buildJourneyTripPlan(journey, places, { title, startDate, travelers: count });
      const created = await services.trips.create(plan.input);
      const saved = await services.trips.saveItinerary(created.id, {
        title,
        days: applyJourneyActivities(created.days, plan.activities),
      });
      void navigate(`/trip/${saved.id}`);
    } catch (caught) {
      setError(
        isServiceError(caught) && caught.code === 'VALIDATION'
          ? t('journey.customize.errorDate')
          : t('journey.customize.errorGeneric'),
      );
      setBusy(false);
    }
  }

  return (
    <Section tone="canvas" spacing="md" aria-labelledby="journey-title">
      <Container>
        <AppLink
          href="/#journeys"
          className="inline-flex min-h-8 items-center gap-1 text-sm font-semibold text-secondary hover:text-primary"
        >
          <ArrowRightIcon className="size-4 rotate-180 rtl:rotate-0" aria-hidden="true" />
          {t('journey.back')}
        </AppLink>

        <div className="mt-space-md grid gap-gutter-lg lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <span className="type-label-sm font-semibold uppercase tracking-widest text-secondary rtl:tracking-normal">
              {t('journey.eyebrow')}
            </span>
            <h1
              id="journey-title"
              className="mt-space-xs font-serif text-4xl font-normal tracking-tight text-primary sm:text-5xl rtl:tracking-normal"
            >
              {title}
            </h1>
            {description ? (
              <p className="type-body mt-space-md max-w-xl leading-relaxed text-on-surface-variant">{description}</p>
            ) : null}
            <p className="mt-space-md flex flex-wrap items-center gap-space-md text-sm font-medium text-primary">
              <span className="inline-flex items-center gap-1.5">
                <CalendarIcon className="size-4 text-secondary" aria-hidden="true" />
                {t('journey.days', { count: dayCount })}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPinIcon className="size-4 text-secondary" aria-hidden="true" />
                {t('journey.stops', { count: stopCount })}
              </span>
            </p>
            <div className="mt-space-lg flex flex-wrap gap-space-sm">
              <ButtonLink as={AppLink} href={`/journeys/${journey.id}?customize=1`} variant="primary" size="md">
                {t('journey.customizeCta')}
              </ButtonLink>
              <ButtonLink as={AppLink} href="/plan" variant="secondary" size="md">
                {t('journey.fromScratch')}
              </ButtonLink>
            </div>
          </div>
          {cover ? (
            <div className="lg:col-span-5">
              <div className="aspect-[16/10] w-full overflow-hidden rounded-2xl border border-hairline/60 bg-surface-container-low">
                <img src={cover.src} alt={isAr && cover.alt.ar ? cover.alt.ar : cover.alt.en} className="h-full w-full object-cover" />
              </div>
            </div>
          ) : null}
        </div>

        <ol className="mt-space-2xl grid gap-gutter-md" aria-label={t('journey.itineraryLabel')}>
          {Array.from({ length: dayCount }, (_, index) => {
            const day = journey.days.find((entry) => entry.dayNumber === index + 1);
            const stops = (day?.placeIds ?? []).flatMap((id) => {
              const place = byId.get(id);
              return place ? [place] : [];
            });

            return (
              <li key={index} className="rounded-2xl border border-hairline bg-surface p-space-lg">
                <h2 className="font-serif text-2xl font-medium text-primary">{t('journey.day', { number: index + 1 })}</h2>
                {stops.length === 0 ? (
                  <p className="mt-space-sm text-sm text-on-surface-variant">{t('journey.emptyDay')}</p>
                ) : (
                  <ul className="mt-space-md grid gap-space-md md:grid-cols-2">
                    {stops.map((place) => {
                      const duration = getDurationLabel(place.avgVisitMinutes);
                      const name = isAr && place.name.ar ? place.name.ar : place.name.en;

                      return (
                        <li key={place.id}>
                          <AppLink
                            href={`/places/${place.slug}`}
                            className="group flex items-center gap-space-md rounded-xl border border-hairline/70 p-space-sm transition-colors hover:border-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary"
                          >
                            <PlaceMedia place={place} sizes="96px" className="size-20 shrink-0 overflow-hidden rounded-lg" />
                            <span className="min-w-0">
                              <span className="block font-serif text-lg text-primary group-hover:text-secondary">{name}</span>
                              <span className="mt-0.5 block text-xs text-on-surface-variant">
                                {t(getAreaLabelKey(place.area))} · {t(getCategoryLabelKey(place.category))}
                              </span>
                              {duration ? (
                                <span className="mt-0.5 inline-flex items-center gap-1 text-xs text-on-surface-variant">
                                  <ClockIcon className="size-3.5" aria-hidden="true" />
                                  {t(duration.key, duration.values)}
                                </span>
                              ) : null}
                            </span>
                          </AppLink>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
        </ol>

        <section
          id="customize"
          ref={panelRef}
          aria-labelledby="customize-title"
          className="mt-space-2xl rounded-2xl border border-secondary/60 bg-surface p-space-lg"
        >
          <h2 id="customize-title" className="font-serif text-2xl font-medium text-primary">
            {t('journey.customize.title')}
          </h2>
          <p className="mt-space-xs max-w-2xl text-sm leading-relaxed text-on-surface-variant">{t('journey.customize.body')}</p>
          <form onSubmit={(event) => void customize(event)} className="mt-space-md grid gap-space-md sm:grid-cols-[1fr_1fr_auto] sm:items-end" noValidate>
            <Input
              id="journey-start-date"
              label={t('journey.customize.startDate')}
              type="date"
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
              required
            />
            <Input
              label={t('journey.customize.travelers')}
              type="number"
              min={1}
              max={20}
              inputMode="numeric"
              value={travelers}
              onChange={(event) => setTravelers(event.target.value)}
              required
            />
            <Button type="submit" variant="primary" size="md" disabled={busy}>
              {busy ? t('journey.customize.creating') : t('journey.customize.submit')}
            </Button>
          </form>
          {error ? (
            <p role="alert" className="mt-space-sm text-sm font-medium text-error">
              {error}
            </p>
          ) : null}
        </section>
      </Container>
    </Section>
  );
}
