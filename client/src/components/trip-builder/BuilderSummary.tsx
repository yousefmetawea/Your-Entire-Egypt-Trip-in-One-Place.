import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import type { Accommodation, BookingRequest, Place, PlaceId, Trip } from '../../types';
import { services } from '../../services';
import type { ItinerarySummary } from '../../lib/builder/summary';
import {
  computeCostBreakdown,
  computeStaySummary,
  getBudgetStatus,
} from '../../lib/builder/summary';
import { formatMoney } from '../../lib/placeDetails';
import { getCategoryLabelKey } from '../../lib/catalog';
import { getBudgetTierLabelKey, isBudgetTier } from '../../lib/planner/options';
import { Badge } from '../ui/Badge';
import { AlertTriangleIcon, BedIcon, CarIcon, InfoIcon, RouteIcon } from '../ui/icons';

export interface BuilderSummaryProps {
  trip: Trip;
  summary: ItinerarySummary;
  placesById: ReadonlyMap<PlaceId, Place>;
}

function Panel({
  icon,
  title,
  index,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  index: number;
  children: React.ReactNode;
}) {
  const reduce = useReducedMotion();

  return (
    <motion.section
      initial={reduce ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }}
      className="flex min-w-0 flex-col rounded-2xl border border-hairline bg-white p-space-lg shadow-[0_18px_36px_-28px_rgba(16,28,21,0.4)]"
    >
      <p className="type-label-sm flex items-center gap-space-xs text-secondary">
        {icon}
        {title}
      </p>
      <div className="mt-space-md min-w-0 flex-1">{children}</div>
    </motion.section>
  );
}

export function BuilderSummary({ trip, summary, placesById }: BuilderSummaryProps) {
  const { t } = useTranslation();
  const [accommodation, setAccommodation] = useState<Accommodation | null>(null);
  const [requests, setRequests] = useState<BookingRequest[]>([]);

  useEffect(() => {
    let active = true;

    if (trip.accommodationId) {
      services.accommodation
        .getById(trip.accommodationId)
        .then((acc) => {
          if (active) setAccommodation(acc);
        })
        .catch(() => {
          if (active) setAccommodation(null);
        });
    }

    services.bookingRequests
      .listMine()
      .then((all) => {
        if (active) {
          // Requests associated with this trip or unassociated airport transfers
          setRequests(all.filter((r) => r.tripId === trip.id || !r.tripId));
        }
      })
      .catch(() => {
        if (active) setRequests([]);
      });

    return () => {
      active = false;
    };
  }, [trip.accommodationId, trip.id]);

  const activeAccommodation = trip.accommodationId ? accommodation : null;

  const staySummary = computeStaySummary(
    trip,
    activeAccommodation ? activeAccommodation.name.en : null,
    activeAccommodation?.priceRange
      ? {
          min: activeAccommodation.priceRange.min,
          max: activeAccommodation.priceRange.max,
          currency: activeAccommodation.priceRange.currency,
        }
      : null,
  );
  const budgetTier = trip.budgetTier && isBudgetTier(trip.budgetTier) ? trip.budgetTier : null;
  const budgetStatus = getBudgetStatus(summary.costs, trip.budget);
  const budgetPercent = budgetStatus
    ? Math.min(100, Math.max(0, Math.round(budgetStatus.ratio * 100)))
    : 0;
  const breakdown = useMemo(() => computeCostBreakdown(trip, placesById), [trip, placesById]);
  const hasMissingData =
    summary.unpricedActivityCount > 0 ||
    summary.missingDurationCount > 0 ||
    summary.missingStartCount > 0;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-space-md">
        <p className="type-label text-secondary">{t('trip.builder.summary.eyebrow')}</p>
        <span className="h-px w-12 bg-secondary/50" aria-hidden="true" />
        <h2 className="type-title-sm text-primary">{t('trip.builder.summary.title')}</h2>
      </div>

      <div className="mt-space-md grid grid-cols-1 items-stretch gap-space-md md:grid-cols-2 xl:grid-cols-3">
        {/* Budget */}
        <Panel
          index={0}
          icon={<RouteIcon className="size-4" />}
          title={t('trip.builder.summary.costTitle')}
        >
          {summary.costs.length > 0 ? (
            <ul className="space-y-space-sm">
              {summary.costs.map((cost) => (
                <li key={cost.currency}>
                  <div className="flex items-baseline justify-between gap-space-sm">
                    <span className="type-small text-on-surface-variant">
                      {t('trip.builder.summary.groupLabel', { count: trip.travelers })}
                    </span>
                    <span className="type-title-md shrink-0 font-display text-primary">
                      {formatMoney({ amount: cost.groupTotal, currency: cost.currency })}
                    </span>
                  </div>
                  <p className="type-small mt-space-xs text-on-surface-variant">
                    {t('trip.builder.summary.perTraveler', {
                      amount: formatMoney({ amount: cost.perTraveler, currency: cost.currency }),
                    })}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="type-small text-on-surface-variant">
              {t('trip.builder.summary.noCosts')}
            </p>
          )}

          {breakdown.length > 0 ? (
            <div className="mt-space-md border-t border-hairline pt-space-md">
              <p className="type-label-sm text-on-surface-variant">
                {t('trip.builder.summary.breakdownTitle')}
              </p>
              {breakdown.map((group) => (
                <div key={group.currency} className="mt-space-sm space-y-space-xs">
                  {group.shares.map((share) => (
                    <div key={share.category}>
                      <div className="flex items-center justify-between gap-space-sm type-small">
                        <span className="text-on-surface-variant">
                          {share.category === 'custom'
                            ? t('trip.builder.summary.customLabel')
                            : t(getCategoryLabelKey(share.category))}
                        </span>
                        <span className="shrink-0 text-primary">
                          {formatMoney({
                            amount: Math.round(share.amount * trip.travelers),
                            currency: group.currency,
                          })}
                        </span>
                      </div>
                      <div
                        className="h-1.5 overflow-hidden rounded-full bg-surface-container-high"
                        role="img"
                        aria-label={t('trip.builder.summary.shareLabel', {
                          percent: Math.round(share.share * 100),
                        })}
                      >
                        <div
                          className="h-full rounded-full bg-[#1f6b3f]"
                          style={{ width: `${Math.min(100, Math.round(share.share * 100))}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          ) : null}

          {summary.unpricedActivityCount > 0 ? (
            <p className="type-small mt-space-md flex items-start gap-space-xs text-on-surface-variant">
              <InfoIcon className="mt-0.5 size-4 shrink-0 text-secondary" />
              {t('trip.builder.summary.unpriced', { count: summary.unpricedActivityCount })}
            </p>
          ) : null}

          <div className="mt-space-md border-t border-hairline pt-space-md">
            <p className="type-label-sm text-primary">{t('trip.builder.summary.budgetTitle')}</p>
            <p className="type-small mt-space-xs text-on-surface-variant">
              {budgetTier
                ? t('trip.builder.summary.budgetPreference', {
                    tier: t(getBudgetTierLabelKey(budgetTier)),
                  })
                : t('trip.builder.summary.budgetPreferenceMissing')}
            </p>

            {trip.budget ? (
              budgetStatus ? (
                <div className="mt-space-sm">
                  <div
                    role="progressbar"
                    aria-label={t('trip.builder.summary.budgetProgressLabel')}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={budgetPercent}
                    className="h-2 overflow-hidden rounded-full bg-surface-container-high"
                  >
                    <div
                      className={
                        budgetStatus.level === 'over'
                          ? 'h-full rounded-full bg-error'
                          : budgetStatus.level === 'near'
                            ? 'h-full rounded-full bg-secondary'
                            : 'h-full rounded-full bg-success'
                      }
                      style={{ width: `${budgetPercent}%` }}
                    />
                  </div>
                  <p className="type-small mt-space-xs text-on-surface-variant">
                    {t('trip.builder.summary.budgetUsed', {
                      percent: Math.round(budgetStatus.ratio * 100),
                      amount: formatMoney(trip.budget),
                    })}
                  </p>
                  {budgetStatus.level === 'over' ? (
                    <p className="type-small mt-space-xs flex items-start gap-space-xs text-error">
                      <AlertTriangleIcon className="mt-0.5 size-4 shrink-0" />
                      {t('trip.builder.summary.budgetOverBy', {
                        amount: formatMoney({
                          amount: Math.abs(budgetStatus.remaining),
                          currency: trip.budget.currency,
                        }),
                      })}
                    </p>
                  ) : budgetStatus.level === 'near' ? (
                    <p className="type-small mt-space-xs flex items-start gap-space-xs text-secondary">
                      <AlertTriangleIcon className="mt-0.5 size-4 shrink-0" />
                      {t('trip.builder.summary.budgetNear')}
                    </p>
                  ) : (
                    <p className="type-small mt-space-xs text-on-surface-variant">
                      {t('trip.builder.summary.budgetRemaining', {
                        amount: formatMoney({
                          amount: budgetStatus.remaining,
                          currency: trip.budget.currency,
                        }),
                      })}
                    </p>
                  )}
                </div>
              ) : (
                <p className="type-small mt-space-xs text-on-surface-variant">
                  {t('trip.builder.summary.budgetCurrencyMismatch', {
                    currency: trip.budget.currency,
                  })}
                </p>
              )
            ) : null}

            <p className="type-small mt-space-md text-on-surface-variant">
              {t('trip.builder.summary.costNote')}
            </p>
          </div>
        </Panel>

        {/* Stay */}
        <Panel
          index={1}
          icon={<BedIcon className="size-4" />}
          title={t('trip.builder.summary.stayTitle')}
        >
          {staySummary ? (
            <>
              <p className="type-title-md break-words font-display text-primary">
                {staySummary.name}
              </p>
              <p className="type-small mt-space-xs text-on-surface-variant">
                {staySummary.isUnpriced
                  ? t('trip.builder.summary.stayUnpriced')
                  : staySummary.estimatedTotalMin && staySummary.nights
                    ? t('trip.builder.summary.stayWithNights', {
                        nightly: staySummary.nightlyMin,
                        curr: staySummary.currency,
                        total: staySummary.estimatedTotalMin,
                        nights: staySummary.nights,
                      })
                    : t('trip.builder.summary.stayNightly', {
                        nightly: staySummary.nightlyMin,
                        curr: staySummary.currency,
                      })}
              </p>
            </>
          ) : (
            <p className="type-small text-on-surface-variant">
              {t('trip.builder.summary.noStaySelected')}
            </p>
          )}
        </Panel>

        {/* Transport */}
        <Panel
          index={2}
          icon={<CarIcon className="size-4" />}
          title={t('trip.builder.summary.transportTitle')}
        >
          {requests.length > 0 ? (
            <>
              <p className="type-title-md font-display text-primary">
                {t('trip.builder.summary.transferCount', { count: requests.length })}
              </p>
              <ul className="mt-space-sm space-y-space-xs">
                {requests.map((r) => (
                  <li key={r.id} className="flex items-center justify-between gap-space-sm">
                    <span className="type-small min-w-0 truncate text-on-surface-variant">
                      {r.referenceCode ?? r.id}
                    </span>
                    <Badge
                      tone={
                        r.status === 'confirmed'
                          ? 'success'
                          : r.status === 'cancelled'
                            ? 'danger'
                            : 'warning'
                      }
                      size="sm"
                    >
                      {r.status === 'confirmed'
                        ? t('booking.status.confirmed')
                        : r.status === 'cancelled'
                          ? t('booking.status.cancelled')
                          : t('booking.status.pending')}
                    </Badge>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="type-small text-on-surface-variant">
              {t('trip.builder.summary.noTransfers')}
            </p>
          )}
        </Panel>
      </div>

      {/* Compact final summary strip */}
      <div className="mt-space-md flex flex-wrap items-center gap-x-space-lg gap-y-space-sm rounded-2xl border border-hairline bg-surface-container-lowest px-space-lg py-space-md">
        <span className="type-small text-on-surface-variant">
          <span className="type-label-sm text-primary">{t('trip.summary.daysLabel')}:</span>{' '}
          {t('trip.summary.dayCount', { count: trip.days.length })}
        </span>
        <span className="type-small text-on-surface-variant">
          <span className="type-label-sm text-primary">{t('trip.summary.activitiesLabel')}:</span>{' '}
          {t('trip.summary.activityCount', { count: summary.activityCount })}
        </span>
        <span className="type-small text-on-surface-variant">
          <span className="type-label-sm text-primary">{t('trip.summary.placesLabel')}:</span>{' '}
          {t('trip.summary.placeCount', { count: summary.placeCount })}
        </span>
        {summary.customActivityCount > 0 ? (
          <span className="type-small text-on-surface-variant">
            <span className="type-label-sm text-primary">
              {t('trip.builder.summary.customLabel')}:
            </span>{' '}
            {t('trip.builder.summary.customCount', { count: summary.customActivityCount })}
          </span>
        ) : null}
        {hasMissingData ? (
          <span className="type-small flex flex-wrap items-center gap-space-xs text-secondary">
            <InfoIcon className="size-4 shrink-0" />
            {[
              summary.missingStartCount > 0
                ? t('trip.builder.summary.missingStarts', { count: summary.missingStartCount })
                : null,
              summary.missingDurationCount > 0
                ? t('trip.builder.summary.missingDurations', {
                    count: summary.missingDurationCount,
                  })
                : null,
              summary.unpricedActivityCount > 0
                ? t('trip.builder.summary.missingPrices', { count: summary.unpricedActivityCount })
                : null,
            ]
              .filter(Boolean)
              .join(' · ')}
          </span>
        ) : null}
      </div>
    </div>
  );
}
