import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import type { PlannerFormValues } from '../../../types';
import { formatIsoDate } from '../../../lib/date';
import { getBudgetTierLabelKey, isBudgetTier, MAX_TRAVELERS } from '../../../lib/planner/options';
import { getRouteCities, orderRoute } from '../../../lib/planner/routeMap';
import { EgyptRouteMap } from './EgyptRouteMap';
import { ObeliskPanel } from './ObeliskPanel';

/** Map + the answers so far. The route grows as interests are chosen. */
export function RoutePanel({
  values,
  stepIndex,
}: {
  values: PlannerFormValues;
  stepIndex: number;
}) {
  const { t, i18n } = useTranslation();
  const reduce = useReducedMotion();
  const route = orderRoute(getRouteCities(values.interests));
  const arrow = i18n.dir() === 'rtl' ? '←' : '→';

  const start = formatIsoDate(values.startDate);
  const end = formatIsoDate(values.endDate);
  const travelers = Number(values.travelers);
  const chips: string[] = [];
  if (start && end) chips.push(t('planner.summary.dateRange', { from: start, to: end }));
  if (Number.isInteger(travelers) && travelers >= 1 && travelers <= MAX_TRAVELERS) {
    chips.push(t('planner.travelers.summary', { count: travelers }));
  }
  if (isBudgetTier(values.budgetTier)) chips.push(t(getBudgetTierLabelKey(values.budgetTier)));

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="relative overflow-hidden rounded-[18px] border border-[#9aa68b] bg-[#f4f2e9] p-4 shadow-[0_24px_48px_-40px_rgba(16,28,21,0.55)] sm:p-5"
    >
      <p className="type-label tracking-[0.2em] text-[#2F5A3A]">{t('planner.stage.title')}</p>

      <div className="relative mt-3 overflow-hidden rounded-[12px] border border-[#b9c2a8] bg-[#e4e4d6]">
        <ObeliskPanel
          stepIndex={stepIndex}
          className="pointer-events-none absolute bottom-[2%] left-[2%] z-0 h-[44%] w-[19%] opacity-20"
        />
        <EgyptRouteMap
          interests={values.interests}
          className="relative z-10 mx-auto block h-auto max-h-[290px] w-full lg:max-h-[300px]"
        />
      </div>

      <div className="mt-4">
        <p className="type-label text-[0.62rem] tracking-[0.18em] text-[#34443a]">
          {t('planner.stage.routeLabel')}
        </p>
        <ul className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
          {route.map((city, index) => (
            <li key={city.id} className="flex items-center gap-2">
              <span className="font-display text-[0.95rem] leading-snug text-[#101C15]">
                {t(`planner.stage.cities.${city.id}`)}
              </span>
              {index < route.length - 1 ? (
                <span aria-hidden="true" className="text-[0.85rem] text-[#2F5A3A]/60">
                  {arrow}
                </span>
              ) : null}
            </li>
          ))}
        </ul>
        <p className="mt-2 max-w-[42ch] type-small leading-relaxed text-[#34443a]/90">
          {values.interests.length === 0 ? t('planner.stage.hintEmpty') : t('planner.stage.hint')}
        </p>
        {chips.length > 0 ? (
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {chips.map((chip) => (
              <li
                key={chip}
                className="rounded-full border border-[#9aa68b] bg-[#eae9df] px-2.5 py-1 type-label-sm text-[0.68rem] tracking-[0.04em] text-[#3b4a3f]"
                dir="auto"
              >
                {chip}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </motion.div>
  );
}
