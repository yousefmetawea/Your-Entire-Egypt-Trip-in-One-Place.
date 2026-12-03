import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import type { Place, PlaceId, Trip } from '../../types';
import { AppLink } from '../../app/AppLink';
import type { ItinerarySaveStatus } from '../../hooks/useTripEditor';
import { formatIsoDate } from '../../lib/date';
import { getTripCityIds, orderRoute, ROUTE_CITIES } from '../../lib/planner/routeMap';
import { getBudgetTierLabelKey, isBudgetTier } from '../../lib/planner/options';
import { Button, ButtonLink } from '../ui/Button';
import { SplitText } from '../motion/SplitText';
import { PlaceMedia } from '../places/PlaceMedia';
import {
  AlertTriangleIcon,
  CalendarIcon,
  CheckIcon,
  ClockIcon,
  CompassIcon,
  InfoIcon,
  PencilIcon,
  RedoIcon,
  RouteIcon,
  UndoIcon,
  UsersIcon,
} from '../ui/icons';
import { TripSnapshot } from './TripSnapshot';

export interface BuilderHeaderProps {
  trip: Trip;
  placesById: ReadonlyMap<PlaceId, Place>;
  canUndo: boolean;
  canRedo: boolean;
  saveStatus: ItinerarySaveStatus;
  onRetrySave: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onEditTitle: () => void;
}

function SaveStatus({ status, onRetry }: { status: ItinerarySaveStatus; onRetry: () => void }) {
  const { t } = useTranslation();

  if (status === 'error') {
    return (
      <div
        role="alert"
        className="flex flex-wrap items-center gap-space-sm rounded-full bg-error-container px-space-md py-space-xs text-on-error-container"
      >
        <AlertTriangleIcon className="size-4 shrink-0" />
        <span className="type-small">{t('trip.builder.save.error')}</span>
        <button
          type="button"
          onClick={onRetry}
          className="type-label-sm underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          {t('trip.builder.save.retry')}
        </button>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="inline-flex items-center gap-space-xs rounded-full border border-white/20 bg-white/10 px-space-md py-space-xs type-small text-[#eef3e8] backdrop-blur-sm"
    >
      {status === 'saving' ? (
        <ClockIcon className="size-4 animate-pulse text-[#b6ce67]" />
      ) : (
        <CheckIcon className="size-4 text-[#b6ce67]" />
      )}
      {status === 'saving' ? t('trip.builder.save.saving') : t('trip.builder.save.saved')}
    </div>
  );
}

export function BuilderHeader({
  trip,
  placesById,
  canUndo,
  canRedo,
  saveStatus,
  onRetrySave,
  onUndo,
  onRedo,
  onEditTitle,
}: BuilderHeaderProps) {
  const { t, i18n } = useTranslation();
  const reduce = useReducedMotion();
  const startDate = formatIsoDate(trip.startDate);
  const endDate = formatIsoDate(trip.endDate);
  const dateText =
    startDate && endDate
      ? t('trip.dateRange', { from: startDate, to: endDate })
      : startDate
        ? t('trip.dateFrom', { date: startDate })
        : endDate
          ? t('trip.dateUntil', { date: endDate })
          : t('trip.summary.notSet');
  const budgetTier = trip.budgetTier && isBudgetTier(trip.budgetTier) ? trip.budgetTier : null;

  const heroPlace = useMemo(() => {
    for (const day of trip.days) {
      for (const activity of day.activities) {
        if (activity.source.type !== 'place') continue;
        const place = placesById.get(activity.source.placeId);
        if (place && place.images.length > 0) return place;
      }
    }
    return null;
  }, [trip, placesById]);

  const destinationNames = useMemo(() => {
    const cityIds = getTripCityIds(trip, placesById);
    return orderRoute(ROUTE_CITIES.filter((city) => cityIds.includes(city.id))).map((city) =>
      t(`planner.stage.cities.${city.id}`),
    );
  }, [trip, placesById, t]);
  const arrow = i18n.dir() === 'rtl' ? ' ← ' : ' → ';

  const ease = [0.16, 1, 0.3, 1] as const;

  return (
    <header className="relative isolate overflow-hidden rounded-3xl bg-[#101c15] text-[#eef3e8] shadow-[0_36px_80px_-48px_rgba(16,28,21,0.75)]">
      {/* Contained destination photo with a controlled forest overlay. */}
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        {heroPlace ? (
          <motion.div
            initial={reduce ? false : { opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.4, ease }}
            className="absolute inset-0"
          >
            <PlaceMedia place={heroPlace} priority sizes="100vw" className="size-full" />
          </motion.div>
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-t from-[#101c15] via-[#101c15]/80 to-[#101c15]/45" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#101c15]/85 via-[#101c15]/25 to-transparent rtl:bg-gradient-to-l" />
      </div>

      <div className="relative p-space-lg sm:p-space-xl lg:p-space-2xl">
        <div className="flex flex-wrap items-center justify-between gap-space-sm">
          <nav aria-label={t('trip.breadcrumbLabel')}>
            <AppLink
              href="/plan"
              className="type-label inline-flex items-center gap-space-xs text-[#b6ce67] transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <RouteIcon className="size-4" />
              {t('trip.backToPlanner')}
            </AppLink>
          </nav>
          <SaveStatus status={saveStatus} onRetry={onRetrySave} />
        </div>

        <div className="mt-space-xl grid grid-cols-1 items-end gap-space-xl lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-space-md">
              <p className="type-label text-[#b6ce67]">{t('trip.builder.eyebrow')}</p>
              <span className="h-px w-12 bg-[#b6ce67]/50" aria-hidden="true" />
              <span className="inline-flex items-center rounded-full border border-white/30 px-space-sm py-0.5 type-label-sm text-[#eef3e8]">
                {t('trip.draftBadge')}
              </span>
            </div>

            <div className="mt-space-sm flex flex-wrap items-start gap-space-sm">
              <h1
                id="trip-heading"
                dir="auto"
                className="type-display max-w-4xl text-balance font-medium"
              >
                <SplitText as="span">{trip.title}</SplitText>
              </h1>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onEditTitle}
                startIcon={<PencilIcon />}
                className="mt-space-xs !text-[#eef3e8] hover:!bg-white/10"
              >
                {t('trip.builder.editTitle')}
              </Button>
            </div>

            <motion.p
              initial={reduce ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3, ease }}
              className="mt-space-md type-label-sm tracking-[0.14em] text-[#b6ce67] uppercase"
            >
              {destinationNames.join(arrow)}
            </motion.p>

            <motion.div
              initial={reduce ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.4, ease }}
              className="mt-space-lg flex flex-wrap items-center gap-x-space-lg gap-y-space-sm border-t border-white/15 pt-space-md type-small text-[#c9d4bf]"
            >
              <span className="inline-flex items-center gap-space-xs">
                <CalendarIcon className="size-4 text-[#b6ce67]" />
                <bdi>{dateText}</bdi>
              </span>
              <span className="inline-flex items-center gap-space-xs">
                <UsersIcon className="size-4 text-[#b6ce67]" />
                {t('planner.travelers.summary', { count: trip.travelers })}
              </span>
              {budgetTier ? (
                <span className="inline-flex items-center gap-space-xs">
                  <InfoIcon className="size-4 text-[#b6ce67]" />
                  {t(getBudgetTierLabelKey(budgetTier))}
                </span>
              ) : null}
            </motion.div>

            <motion.div
              initial={reduce ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.5, ease }}
              className="mt-space-lg flex flex-wrap items-center gap-space-sm"
            >
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={onUndo}
                disabled={!canUndo}
                startIcon={<UndoIcon />}
              >
                {t('trip.builder.undo')}
              </Button>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={onRedo}
                disabled={!canRedo}
                startIcon={<RedoIcon />}
              >
                {t('trip.builder.redo')}
              </Button>
              <span
                className="mx-space-xs hidden h-6 w-px bg-white/20 sm:block"
                aria-hidden="true"
              />
              <ButtonLink
                as={AppLink}
                href="/discover"
                variant="ghost"
                size="sm"
                startIcon={<CompassIcon />}
                className="!text-[#eef3e8] hover:!bg-white/10"
              >
                {t('trip.addPlaces')}
              </ButtonLink>
            </motion.div>
          </div>

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.35, ease }}
            className="lg:col-span-5"
          >
            <TripSnapshot trip={trip} placesById={placesById} />
          </motion.div>
        </div>
      </div>
    </header>
  );
}
