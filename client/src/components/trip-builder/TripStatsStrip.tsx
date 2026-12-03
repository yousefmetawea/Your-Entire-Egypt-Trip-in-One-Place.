import { useEffect } from 'react';
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import type { ItinerarySummary } from '../../lib/builder/summary';
import { formatMoney } from '../../lib/placeDetails';
import { cn } from '../../lib/cn';
import type { CurrencyCode } from '../../types';

function Money({ amount, currency }: { amount: number; currency: CurrencyCode }) {
  const reduce = useReducedMotion();
  const mv = useMotionValue(reduce ? amount : 0);
  const text = useTransform(mv, (v) => formatMoney({ amount: Math.round(v), currency }));

  useEffect(() => {
    if (reduce) {
      mv.set(amount);
      return;
    }
    const controls = animate(mv, amount, { duration: 1.1, ease: [0.16, 1, 0.3, 1] });
    return () => controls.stop();
  }, [amount, reduce, mv]);

  return <motion.span>{text}</motion.span>;
}

function Cell({
  label,
  index,
  children,
  accent = false,
}: {
  label: string;
  index: number;
  children: React.ReactNode;
  accent?: boolean;
}) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.2 + index * 0.08, ease: [0.16, 1, 0.3, 1] }}
      className={cn(
        'min-w-0 border-hairline px-space-lg py-space-md max-lg:odd:border-s-0 max-lg:[&:nth-child(-n+2)]:border-b lg:border-s lg:first:border-s-0',
        accent ? 'bg-[#e9f0c8]' : 'bg-white',
      )}
    >
      <dt className={cn('type-label-sm', accent ? 'text-[#26401f]' : 'text-on-surface-variant')}>
        {label}
      </dt>
      <dd
        className={cn(
          'mt-space-xs font-display leading-tight break-words text-primary',
          accent ? 'text-[1.7rem] sm:text-3xl md:text-4xl' : 'text-2xl md:text-3xl',
        )}
      >
        {children}
      </dd>
    </motion.div>
  );
}

/** Connected editorial strip: one surface, four linked stats, the cost cell carries the lime accent. */
export function TripStatsStrip({
  summary,
  dayCount,
}: {
  summary: ItinerarySummary;
  dayCount: number;
}) {
  const { t } = useTranslation();

  return (
    <dl
      aria-label={t('trip.builder.summary.eyebrow')}
      className="grid grid-cols-2 overflow-hidden rounded-2xl border border-hairline shadow-[0_18px_36px_-28px_rgba(16,28,21,0.4)] lg:grid-cols-4"
    >
      <Cell index={0} label={t('trip.summary.daysLabel')}>
        {t('trip.summary.dayCount', { count: dayCount })}
      </Cell>
      <Cell index={1} label={t('trip.summary.activitiesLabel')}>
        {t('trip.summary.activityCount', { count: summary.activityCount })}
      </Cell>
      <Cell index={2} label={t('trip.summary.placesLabel')}>
        {t('trip.summary.placeCount', { count: summary.placeCount })}
      </Cell>
      <Cell accent index={3} label={t('trip.builder.summary.costTitle')}>
        {summary.costs.length > 0 ? (
          summary.costs.map((cost, i) => (
            <span key={cost.currency}>
              {i > 0 ? ' + ' : null}
              <Money amount={cost.groupTotal} currency={cost.currency} />
            </span>
          ))
        ) : (
          <span className="text-on-surface-variant">{'\u2014'}</span>
        )}
      </Cell>
    </dl>
  );
}
