import { useMemo, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import type { Place, PlaceId, Trip } from '../../types';
import { computeTripSnapshot } from '../../lib/builder/tripSnapshot';
import { formatMoney, formatTime } from '../../lib/placeDetails';
import { CompassIcon, MapPinIcon } from '../ui/icons';

function CoinIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M14.5 9.2c-.5-.8-1.4-1.2-2.5-1.2-1.4 0-2.5.7-2.5 1.8 0 2.6 5 1.3 5 3.9 0 1.1-1.1 1.8-2.5 1.8-1.1 0-2-.4-2.5-1.2M12 6.5V8m0 8v1.5" />
    </svg>
  );
}

const ease = [0.16, 1, 0.3, 1] as const;

const labelClass = 'type-label-sm tracking-[0.18em] text-[#4b5d50] uppercase rtl:tracking-normal';

function Row({
  icon,
  label,
  index,
  children,
}: {
  icon: ReactNode;
  label: string;
  index: number;
  children: ReactNode;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.45 + index * 0.09, ease }}
      className="flex items-start gap-3.5 border-t border-[#cfdcb4] py-3.5 first:border-t-0"
    >
      <span
        aria-hidden="true"
        className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-full bg-[#d1d8c5] text-[#193426]"
      >
        {icon}
      </span>
      <div className="min-w-0">
        <dt className={labelClass}>{label}</dt>
        <dd className="mt-1 text-[#101c15]">{children}</dd>
      </div>
    </motion.div>
  );
}

function BigNumber({
  label,
  value,
  unit,
  delay,
  divided = false,
}: {
  label: string;
  value: string;
  unit: string;
  delay: number;
  divided?: boolean;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay, ease }}
      className={divided ? 'border-s border-[#cfdcb4] ps-4' : undefined}
    >
      <dt className={labelClass}>{label}</dt>
      <dd className="mt-1 flex items-baseline gap-2 text-[#101c15]">
        <span className="font-display text-5xl leading-none font-semibold tabular-nums">
          {value}
        </span>
        <span className="type-small font-medium text-[#193426]">{unit}</span>
      </dd>
    </motion.div>
  );
}

/** Facts about the trip taken from the trip itself. Fields without data are not shown. */
export function TripSnapshot({
  trip,
  placesById,
}: {
  trip: Trip;
  placesById: ReadonlyMap<PlaceId, Place>;
}) {
  const { t, i18n } = useTranslation();
  const reduce = useReducedMotion();
  const snapshot = useMemo(() => computeTripSnapshot(trip, placesById), [trip, placesById]);
  const isArabic = i18n.language.startsWith('ar');
  const number = useMemo(() => new Intl.NumberFormat(i18n.language), [i18n.language]);

  const { durationDays, placeCount, budget, startCityId, firstStop } = snapshot;
  const firstStopName = firstStop
    ? isArabic
      ? (firstStop.name.ar ?? firstStop.name.en)
      : firstStop.name.en
    : '';
  const firstStopTime = firstStop ? formatTime(firstStop.startTime) : null;
  const hasNumbers = durationDays > 0 || placeCount > 0;
  const hasRows = Boolean(startCityId || firstStop || budget);
  let rowIndex = 0;

  return (
    <motion.section
      aria-labelledby="trip-snapshot-title"
      initial={reduce ? false : { opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.9, delay: 0.25, ease }}
      className="trip-snapshot-card relative overflow-hidden rounded-3xl p-5 sm:p-6"
    >
      <div className="flex items-center gap-2.5">
        <span
          className="size-2 rounded-full bg-[#b6ce67] ring-4 ring-[#b6ce67]/35"
          aria-hidden="true"
        />
        <h2
          id="trip-snapshot-title"
          className="type-label-sm tracking-[0.22em] text-[#193426] uppercase rtl:tracking-normal"
        >
          {t('trip.builder.snapshot.title')}
        </h2>
      </div>

      <dl className="mt-4">
        {hasNumbers ? (
          <div className={hasRows ? 'grid grid-cols-2 gap-4 pb-5' : 'grid grid-cols-2 gap-4'}>
            {durationDays > 0 ? (
              <BigNumber
                label={t('trip.builder.snapshot.duration')}
                value={number.format(durationDays)}
                unit={t('trip.builder.snapshot.days', { count: durationDays })}
                delay={0.35}
              />
            ) : null}
            {placeCount > 0 ? (
              <BigNumber
                label={t('trip.builder.snapshot.places')}
                value={number.format(placeCount)}
                unit={t('trip.builder.snapshot.placesUnit', { count: placeCount })}
                delay={0.42}
                divided={durationDays > 0}
              />
            ) : null}
          </div>
        ) : null}

        <div className={hasNumbers && hasRows ? 'border-t border-[#cfdcb4] pt-1' : undefined}>
          {startCityId ? (
            <Row
              index={rowIndex++}
              icon={<MapPinIcon className="size-4" />}
              label={t('trip.builder.snapshot.start')}
            >
              <span className="font-display text-lg leading-snug font-semibold">
                {t(`planner.stage.cities.${startCityId}`)}
              </span>
            </Row>
          ) : null}
          {firstStop ? (
            <Row
              index={rowIndex++}
              icon={<CompassIcon className="size-4" />}
              label={t('trip.builder.snapshot.firstStop')}
            >
              <span className="font-display text-lg leading-snug font-semibold">
                {firstStopName}
              </span>
              <span className="type-small mt-0.5 block text-[#4b5d50]">
                {firstStopTime
                  ? t('trip.builder.snapshot.dayAt', {
                      day: firstStop.dayNumber,
                      time: firstStopTime,
                    })
                  : t('trip.builder.snapshot.dayOnly', { day: firstStop.dayNumber })}
              </span>
            </Row>
          ) : null}
          {budget ? (
            <Row
              index={rowIndex}
              icon={<CoinIcon className="size-4" />}
              label={
                budget.kind === 'budget'
                  ? t('trip.builder.snapshot.budget')
                  : t('trip.builder.snapshot.estimatedCost')
              }
            >
              {budget.amounts.map((amount) => (
                <span
                  key={amount.currency}
                  className="font-display block text-lg leading-snug font-semibold tabular-nums"
                >
                  {formatMoney(amount)}
                </span>
              ))}
            </Row>
          ) : null}
        </div>
      </dl>
    </motion.section>
  );
}
