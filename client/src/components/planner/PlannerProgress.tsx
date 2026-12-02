import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import type { PlannerFormValues, PlannerStep } from '../../types';
import { PLANNER_STEPS } from '../../types';
import { cn } from '../../lib/cn';
import { getPlannerStepLabelKey, getPlannerStepShortLabelKey } from '../../lib/planner/options';
import { hasPlannerErrors, validatePlannerStep } from '../../lib/planner/validation';

export interface PlannerProgressProps {
  currentStep: PlannerStep;
  values: PlannerFormValues;
  onStepSelect: (step: PlannerStep) => void;
}

/** Six hairline segments. Labels from sm and up; the number stays visible on small screens. */
export function PlannerProgress({ currentStep, values, onStepSelect }: PlannerProgressProps) {
  const { t } = useTranslation();
  const currentIndex = PLANNER_STEPS.indexOf(currentStep);

  return (
    <nav aria-label={t('planner.progressLabel')}>
      <ol className="grid grid-cols-6 gap-1.5 md:gap-2.5">
        {PLANNER_STEPS.map((step, index) => {
          const isCurrent = step === currentStep;
          const isComplete =
            index < currentIndex && !hasPlannerErrors(validatePlannerStep(step, values));
          const status = isCurrent
            ? t('planner.current')
            : isComplete
              ? t('planner.completed')
              : t('planner.upcoming');

          return (
            <li key={step}>
              <button
                type="button"
                onClick={() => onStepSelect(step)}
                aria-current={isCurrent ? 'step' : undefined}
                aria-label={`${t(getPlannerStepShortLabelKey(step), {
                  number: String(index + 1).padStart(2, '0'),
                })}: ${t(getPlannerStepLabelKey(step))} (${status})`}
                className="group block w-full cursor-pointer text-start focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2F5A3A]"
              >
                <span className="relative block h-[3px] w-full overflow-hidden rounded-full bg-[#9aa68b]">
                  <motion.span
                    className={cn(
                      'absolute inset-y-0 start-0 rounded-full',
                      isCurrent ? 'bg-[#101C15]' : 'bg-[#2F5A3A]',
                    )}
                    initial={false}
                    animate={{
                      width: isCurrent || isComplete || index < currentIndex ? '100%' : '0%',
                    }}
                    transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  />
                </span>
                <span
                  className={cn(
                    'mt-2 hidden truncate type-label-sm text-[0.66rem] tracking-[0.14em] uppercase transition-colors sm:block',
                    isCurrent ? 'text-[#101C15]' : 'text-[#34443a]/80 group-hover:text-[#101C15]',
                  )}
                >
                  <span className="me-1.5 tabular-nums opacity-80">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  {t(getPlannerStepLabelKey(step))}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
