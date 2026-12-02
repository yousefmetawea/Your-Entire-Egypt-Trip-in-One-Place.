import { useLayoutEffect, type RefObject } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import { gsap } from 'gsap';
import type {
  AccommodationType,
  BudgetTier,
  PlannerErrors,
  PlannerFormValues,
  PlannerStep,
  TransportType,
} from '../../types';
import { PLANNER_STEPS } from '../../types';
import { cn } from '../../lib/cn';
import { enumerateDates, getTodayIsoDate, isIsoDate } from '../../lib/date';
import { fmtDate, fmtWeekday } from '../../lib/mytrip/format';
import {
  ACCOMMODATION_PREFERENCES,
  BUDGET_TIERS,
  getAccommodationPreferenceLabelKey,
  getBudgetTierDescriptionKey,
  getBudgetTierLabelKey,
  getInterestLabelKey,
  getPlannerErrorKey,
  getPlannerStepLabelKey,
  getTransportPreferenceLabelKey,
  MAX_TRAVELERS,
  MAX_TRIP_DAYS,
  SELECTABLE_INTERESTS,
  TRANSPORT_PREFERENCES,
} from '../../lib/planner/options';
import { CalendarIcon, CheckIcon } from '../ui/icons';

export interface PlannerStepContentProps {
  step: PlannerStep;
  values: PlannerFormValues;
  errors: PlannerErrors;
  headingRef: RefObject<HTMLHeadingElement | null>;
  onChange: (patch: Partial<PlannerFormValues>) => void;
  onToggleInterest: (interest: PlannerFormValues['interests'][number], selected: boolean) => void;
}

const FOCUS =
  'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2F5A3A]';

/** Card photos. File names in this repo are unreliable, these were checked by eye. */
const INTEREST_IMAGES: Record<string, string> = {
  history: '/images/places/valley-of-the-kings.jpg',
  culture: '/images/places/grand-egyptian-museum.jpg',
  adventure: '/images/places/blue-hole-dahab.jpg',
};

const TRANSPORT_IMAGES: Record<string, string> = {
  transfer: '/images/stay/airport.jpg',
  'private-car': '/images/stay/private-car.jpg',
  bus: '/images/stay/bus.jpg',
  metro: '/images/stay/metro.jpg',
};

interface StepHeadingProps {
  step: PlannerStep;
  titleKey: string;
  descriptionKey: string;
  headingRef: RefObject<HTMLHeadingElement | null>;
}

function StepHeading({ step, titleKey, descriptionKey, headingRef }: StepHeadingProps) {
  const { t } = useTranslation();
  const index = PLANNER_STEPS.indexOf(step);
  const title = t(titleKey);

  useLayoutEffect(() => {
    const el = headingRef.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const words = el.querySelectorAll('[data-word]');
    const tween = gsap.fromTo(
      words,
      { yPercent: 115, opacity: 0 },
      { yPercent: 0, opacity: 1, duration: 0.9, ease: 'expo.out', stagger: 0.06, delay: 0.25 },
    );
    return () => {
      tween.kill();
    };
  }, [headingRef, title]);

  return (
    <div className="max-w-2xl">
      <div className="flex items-center gap-3">
        <span className="type-label text-[0.66rem] tracking-[0.22em] text-[#2F5A3A]">
          {t(getPlannerStepLabelKey(step))}
        </span>
        <span className="h-px flex-1 bg-[#9aa68b]" aria-hidden="true" />
        <span
          dir="ltr"
          className="font-display text-[0.72rem] tabular-nums tracking-[0.12em] text-[#34443a]/70"
        >
          {String(index + 1).padStart(2, '0')} / {String(PLANNER_STEPS.length).padStart(2, '0')}
        </span>
      </div>
      <h2
        id={`planner-${step}-heading`}
        ref={headingRef}
        tabIndex={-1}
        aria-label={title}
        className="mt-5 font-display text-[2rem] leading-[1.12] tracking-[-0.01em] text-[#101C15] outline-none focus:outline-none focus-visible:outline-none md:text-[2.55rem]"
      >
        {title.split(' ').map((word, i) => (
          <span key={`${word}-${i}`} className="inline-block overflow-hidden pb-[0.14em] align-top">
            <span data-word className="inline-block" aria-hidden="true">
              {word}
              {'\u00a0'}
            </span>
          </span>
        ))}
      </h2>
      <p className="type-body-lg mt-4 max-w-[48ch] leading-relaxed text-[#34443a]">
        {t(descriptionKey)}
      </p>
    </div>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-space-sm type-small text-[#a33b2a]">
      {message}
    </p>
  );
}

function Note({ children }: { children: string }) {
  return <p className="type-small mt-space-lg max-w-xl text-[#34443a]/85">{children}</p>;
}

interface Option {
  value: string;
  label: string;
  description?: string;
  image?: string;
}

interface ChoiceListProps {
  name: string;
  labelledBy: string;
  describedBy?: string;
  options: readonly Option[];
  value: string;
  onChange: (value: string) => void;
}

/** Rows on a hairline list. The chosen row lifts into a cream card so the choice reads at a glance. */
function ChoiceList({ name, labelledBy, describedBy, options, value, onChange }: ChoiceListProps) {
  return (
    <div
      role="radiogroup"
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      aria-invalid={Boolean(describedBy) || undefined}
      className="mt-8 max-w-2xl border-t border-[#9aa68b]"
    >
      {options.map((option, index) => {
        const selected = value === option.value;
        return (
          <label
            key={option.value}
            className={cn(
              'group relative flex cursor-pointer items-center gap-4 border-b border-[#9aa68b] px-3 py-4 transition-[background-color,color,box-shadow] duration-300 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#2F5A3A] md:gap-5 md:px-5 md:py-[1.15rem]',
              selected
                ? 'rounded-[14px] border-transparent bg-[#101C15] shadow-[0_22px_44px_-28px_rgba(16,28,21,0.55)]'
                : 'hover:bg-[#101C15]/[0.04]',
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={selected}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            <span
              aria-hidden="true"
              className={cn(
                'w-6 shrink-0 font-display text-[0.75rem] tabular-nums tracking-[0.08em] transition-colors',
                selected ? 'text-[#F4F2E9]/45' : 'text-[#34443a]/50',
              )}
            >
              {String(index + 1).padStart(2, '0')}
            </span>
            <span className="min-w-0 flex-1">
              <span
                className={cn(
                  'block font-display text-[1.3rem] leading-tight transition-colors md:text-[1.55rem]',
                  selected ? 'text-[#F4F2E9]' : 'text-[#101C15]',
                )}
              >
                {option.label}
              </span>
              {option.description ? (
                <span
                  className={cn(
                    'mt-1 block type-small leading-relaxed',
                    selected ? 'text-[#F4F2E9]/65' : 'text-[#34443a]',
                  )}
                >
                  {option.description}
                </span>
              ) : null}
            </span>
            {option.image ? (
              <span
                className={cn(
                  'relative hidden size-12 shrink-0 overflow-hidden rounded-[10px] sm:block',
                  selected ? 'ring-1 ring-white/15' : 'opacity-65 group-hover:opacity-90',
                )}
              >
                <img src={option.image} alt="" loading="lazy" className="size-full object-cover" />
              </span>
            ) : null}
            <span
              aria-hidden="true"
              className={cn(
                'flex size-6 shrink-0 items-center justify-center rounded-full border transition-colors duration-300',
                selected
                  ? 'border-[#B6CE67] bg-[#B6CE67] text-[#101C15]'
                  : 'border-[#7f8c70] text-transparent',
              )}
            >
              <CheckIcon className="size-3.5" />
            </span>
          </label>
        );
      })}
    </div>
  );
}

function getTripLength(
  startDate: string,
  endDate: string,
): { days: number; nights: number } | null {
  if (!isIsoDate(startDate) || !isIsoDate(endDate) || endDate < startDate) return null;
  try {
    const days = enumerateDates(startDate, endDate).length;
    return { days, nights: Math.max(days - 1, 0) };
  } catch {
    return null;
  }
}

interface DarkFieldProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  /** Human-readable echo of the value (native date inputs follow the browser locale). */
  preview?: string | null;
  children: (props: { id: string; describedBy?: string }) => React.ReactNode;
}

function DarkField({ id, label, hint, error, preview, children }: DarkFieldProps) {
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div>
      <label htmlFor={id} className="block type-label tracking-[0.18em] text-[#2F5A3A]">
        {label}
      </label>
      {children({ id, describedBy })}
      {preview ? (
        <p className="mt-space-xs type-small font-semibold text-[#101C15]" aria-live="polite">
          {preview}
        </p>
      ) : null}
      {error ? (
        <FieldError id={`${id}-error`} message={error} />
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-space-xs type-small text-[#34443a]">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

const PRESET_DAYS = [3, 5, 7, 10] as const;

function shiftIsoDate(iso: string, days: number): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

interface DateBoxProps {
  id: string;
  value: string;
  min?: string;
  lang: string;
  placeholder: string;
  describedBy?: string;
  invalid: boolean;
  onChange: (value: string) => void;
}

/** A styled date box. The native input sits invisibly on top, so the picker, keyboard and screen readers keep working while the text follows the page language instead of mm/dd/yyyy. */
function DateBox({
  id,
  value,
  min,
  lang,
  placeholder,
  describedBy,
  invalid,
  onChange,
}: DateBoxProps) {
  const date = fmtDate(value, lang);
  const weekday = fmtWeekday(value, lang);
  return (
    <div
      className={cn(
        'relative mt-2 flex min-h-[4.25rem] items-center justify-between gap-3 rounded-[12px] border bg-[#f4f2e9] px-4 py-3 transition-colors focus-within:border-[#2F5A3A] focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#2F5A3A] hover:border-[#2F5A3A]/60',
        invalid ? 'border-[#a33b2a]/60' : 'border-[#7f8c70]',
      )}
    >
      <span className="min-w-0">
        {date ? (
          <>
            <span className="block font-display text-[1.35rem] leading-tight text-[#101C15]">
              {date}
            </span>
            {weekday ? (
              <span className="mt-0.5 block type-small text-[#34443a]">{weekday}</span>
            ) : null}
          </>
        ) : (
          <span className="block font-display text-[1.15rem] text-[#34443a]/70">{placeholder}</span>
        )}
      </span>
      <CalendarIcon className="size-5 shrink-0 text-[#2F5A3A]" aria-hidden="true" />
      <input
        id={id}
        type="date"
        value={value}
        min={min}
        onChange={(event) => onChange(event.target.value)}
        onClick={(event) => {
          try {
            event.currentTarget.showPicker?.();
          } catch {
            /* the picker needs a user gesture; typing still works */
          }
        }}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        className="absolute inset-0 size-full cursor-pointer opacity-0 [color-scheme:light]"
      />
    </div>
  );
}

function DatesStep({
  values,
  errors,
  headingRef,
  onChange,
}: Omit<PlannerStepContentProps, 'step' | 'onToggleInterest'>) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language?.startsWith('ar') ? 'ar' : 'en';
  const reduce = useReducedMotion();
  const length = getTripLength(values.startDate, values.endDate);
  const startError = errors.startDate ? t(getPlannerErrorKey(errors.startDate)) : undefined;
  const endError = errors.endDate ? t(getPlannerErrorKey(errors.endDate)) : undefined;

  function applyPreset(days: number): void {
    const start = isIsoDate(values.startDate)
      ? values.startDate
      : shiftIsoDate(getTodayIsoDate(), 14);
    onChange({ startDate: start, endDate: shiftIsoDate(start, days - 1) });
  }

  return (
    <>
      <StepHeading
        step="dates"
        titleKey="planner.dates.title"
        descriptionKey="planner.dates.description"
        headingRef={headingRef}
      />

      <div className="mt-8 grid max-w-2xl grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-8">
        <DarkField
          id="planner-start"
          label={t('planner.dates.startLabel')}
          hint={t('planner.dates.startHint')}
          error={startError}
        >
          {({ id, describedBy }) => (
            <DateBox
              id={id}
              value={values.startDate}
              lang={lang}
              placeholder={t('planner.dates.pick')}
              describedBy={describedBy}
              invalid={Boolean(startError)}
              onChange={(value) => onChange({ startDate: value })}
            />
          )}
        </DarkField>
        <DarkField
          id="planner-end"
          label={t('planner.dates.endLabel')}
          hint={t('planner.dates.endHint')}
          error={endError}
        >
          {({ id, describedBy }) => (
            <DateBox
              id={id}
              value={values.endDate}
              min={values.startDate || undefined}
              lang={lang}
              placeholder={t('planner.dates.pick')}
              describedBy={describedBy}
              invalid={Boolean(endError)}
              onChange={(value) => onChange({ endDate: value })}
            />
          )}
        </DarkField>
      </div>

      <div className="mt-6 max-w-2xl">
        <p className="type-label text-[0.62rem] tracking-[0.2em] text-[#34443a]">
          {t('planner.dates.presetsLabel')}
        </p>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {PRESET_DAYS.map((days) => {
            const active = length?.days === days;
            return (
              <button
                key={days}
                type="button"
                aria-pressed={active}
                onClick={() => applyPreset(days)}
                className={cn(
                  'min-h-10 cursor-pointer rounded-full border px-4 type-label-sm transition-colors',
                  FOCUS,
                  active
                    ? 'border-[#101C15] bg-[#101C15] text-[#F4F2E9] shadow-[inset_0_0_0_2px_#b6ce67]'
                    : 'border-[#7f8c70] bg-[#f4f2e9]/80 text-[#101C15] hover:border-[#2F5A3A] hover:text-[#2F5A3A]',
                )}
              >
                {t('planner.dates.days', { count: days })}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-8 max-w-2xl" aria-live="polite">
        <div className="relative h-px w-full bg-[#9aa68b]">
          <motion.span
            className="absolute inset-y-0 start-0 w-full origin-left bg-[#2F5A3A] rtl:origin-right"
            initial={false}
            animate={{ scaleX: length ? 1 : 0 }}
            transition={{ duration: reduce ? 0 : 1, ease: [0.16, 1, 0.3, 1] }}
          />
        </div>
        {length ? (
          <div className="mt-space-md flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <span className="type-label tracking-[0.18em] text-[#2F5A3A]">
              {t('planner.dates.durationLabel')}
            </span>
            <span className="font-display text-3xl text-[#101C15]">
              {t('planner.dates.duration', {
                days: t('planner.dates.days', { count: length.days }),
                nights: t('planner.dates.nights', { count: length.nights }),
              })}
            </span>
            {length.days > MAX_TRIP_DAYS ? (
              <span className="type-small text-[#a33b2a]">
                {t('planner.dates.limit', { count: MAX_TRIP_DAYS })}
              </span>
            ) : null}
          </div>
        ) : (
          <p className="mt-space-md type-small text-[#34443a]">{t('planner.dates.emptyLength')}</p>
        )}
      </div>
    </>
  );
}

function TravelersStep({
  values,
  errors,
  headingRef,
  onChange,
}: Omit<PlannerStepContentProps, 'step' | 'onToggleInterest'>) {
  const { t } = useTranslation();
  const error = errors.travelers ? t(getPlannerErrorKey(errors.travelers)) : undefined;
  const current = Number(values.travelers);
  const valid = Number.isInteger(current) && current >= 1 && current <= MAX_TRAVELERS;
  const stepBy = (delta: number) => {
    const base = valid ? current : 1;
    onChange({ travelers: String(Math.min(MAX_TRAVELERS, Math.max(1, base + delta))) });
  };
  const roundBtn = cn(
    'flex size-14 items-center justify-center rounded-full border border-[#7f8c70] font-display text-3xl text-[#101C15] transition-colors hover:border-[#2F5A3A] hover:text-[#2F5A3A] disabled:opacity-30',
    FOCUS,
  );

  return (
    <>
      <StepHeading
        step="travelers"
        titleKey="planner.travelers.title"
        descriptionKey="planner.travelers.description"
        headingRef={headingRef}
      />

      <div className="mt-space-lg flex items-center gap-6" dir="ltr">
        <button
          type="button"
          className={roundBtn}
          onClick={() => stepBy(-1)}
          disabled={valid && current <= 1}
          aria-label={t('planner.cine.fewer')}
        >
          −
        </button>
        <input
          id="planner-travelers"
          type="number"
          min={1}
          max={MAX_TRAVELERS}
          step={1}
          inputMode="numeric"
          value={values.travelers}
          onChange={(event) => onChange({ travelers: event.target.value })}
          aria-label={t('planner.travelers.label')}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? 'planner-travelers-error' : 'planner-travelers-hint'}
          className={cn(
            'w-32 border-0 border-b border-[#7f8c70] bg-transparent text-center font-display text-8xl text-[#101C15] [appearance:textfield] focus:border-[#2F5A3A] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none',
            FOCUS,
          )}
        />
        <button
          type="button"
          className={roundBtn}
          onClick={() => stepBy(1)}
          disabled={valid && current >= MAX_TRAVELERS}
          aria-label={t('planner.cine.more')}
        >
          +
        </button>
      </div>

      <div className="mt-space-lg flex max-w-md flex-wrap gap-2" aria-hidden="true">
        {Array.from({ length: MAX_TRAVELERS }, (_, i) => (
          <span
            key={i}
            className={cn(
              'size-3 rounded-full border transition-all duration-500',
              valid && i < current
                ? 'scale-100 border-[#2F5A3A] bg-[#2F5A3A]'
                : 'scale-75 border-[#7f8c70]',
            )}
          />
        ))}
      </div>

      {error ? (
        <FieldError id="planner-travelers-error" message={error} />
      ) : (
        <p id="planner-travelers-hint" className="mt-space-md type-small text-[#34443a]">
          {t('planner.travelers.hint', { count: MAX_TRAVELERS })}
        </p>
      )}
    </>
  );
}

function BudgetStep({
  values,
  errors,
  headingRef,
  onChange,
}: Omit<PlannerStepContentProps, 'step' | 'onToggleInterest'>) {
  const { t } = useTranslation();
  const error = errors.budgetTier ? t(getPlannerErrorKey(errors.budgetTier)) : undefined;
  const options = BUDGET_TIERS.map((tier) => ({
    value: tier,
    label: t(getBudgetTierLabelKey(tier)),
    description: t(getBudgetTierDescriptionKey(tier)),
  }));

  return (
    <>
      <StepHeading
        step="budget"
        titleKey="planner.budget.title"
        descriptionKey="planner.budget.description"
        headingRef={headingRef}
      />
      <ChoiceList
        name="planner-budget"
        labelledBy="planner-budget-heading"
        describedBy={error ? 'planner-budget-error' : undefined}
        options={options}
        value={values.budgetTier}
        onChange={(value) => onChange({ budgetTier: value as BudgetTier })}
      />
      <FieldError id="planner-budget-error" message={error} />
      <Note>{t('planner.budget.note')}</Note>
    </>
  );
}

function InterestsStep({
  values,
  errors,
  headingRef,
  onToggleInterest,
}: Omit<PlannerStepContentProps, 'step' | 'onChange'>) {
  const { t } = useTranslation();
  const error = errors.interests ? t(getPlannerErrorKey(errors.interests)) : undefined;

  return (
    <>
      <StepHeading
        step="interests"
        titleKey="planner.interests.title"
        descriptionKey="planner.interests.description"
        headingRef={headingRef}
      />

      <div
        role="group"
        aria-labelledby="planner-interests-heading"
        aria-describedby={error ? 'planner-interests-error' : 'planner-interests-note'}
        aria-invalid={Boolean(error) || undefined}
        className="mt-space-lg grid max-w-2xl grid-cols-3 gap-2 sm:gap-3"
      >
        {SELECTABLE_INTERESTS.map((interest) => {
          const selected = values.interests.includes(interest);
          return (
            <button
              key={interest}
              type="button"
              aria-pressed={selected}
              onClick={() => onToggleInterest(interest, !selected)}
              className={cn(
                'group relative flex aspect-[3/5] w-full cursor-pointer flex-col justify-end overflow-hidden rounded-[3px] border p-3 text-start transition-[border-color,box-shadow] duration-500 sm:aspect-[4/5] sm:p-5',
                FOCUS,
                selected
                  ? 'border-[#B6CE67] shadow-[0_0_46px_-14px_rgba(182,206,103,0.7)]'
                  : 'border-[#9aa68b] hover:border-[#B6CE67]/50',
              )}
            >
              <img
                src={INTEREST_IMAGES[interest]}
                alt=""
                loading="lazy"
                className={cn(
                  'absolute inset-0 size-full object-cover transition-[transform,opacity,filter] duration-[900ms] group-hover:scale-105',
                  selected ? 'scale-105 opacity-100' : 'opacity-55 saturate-50',
                )}
              />
              <span className="absolute inset-0 bg-gradient-to-t from-[#0B1510] via-[#0B1510]/40 to-transparent" />
              <span
                className={cn(
                  'absolute end-2 top-2 flex size-6 items-center justify-center rounded-full border transition-all duration-300 sm:end-4 sm:top-4 sm:size-7',
                  selected
                    ? 'scale-100 border-[#B6CE67] bg-[#B6CE67] text-[#0B1510]'
                    : 'scale-90 border-white/40 text-transparent',
                )}
                aria-hidden="true"
              >
                <CheckIcon className="size-4" />
              </span>
              <span className="relative font-display text-base text-[#EDEEE4] min-[420px]:text-xl sm:text-3xl">
                {t(getInterestLabelKey(interest))}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-space-lg flex flex-wrap items-center gap-x-6 gap-y-2">
        <p className="type-label tracking-[0.15em] text-[#2F5A3A]">
          {t('planner.interests.selectedCount', { count: values.interests.length })}
        </p>
        <p className="type-small text-[#34443a]">
          <span className="me-2 inline-block rounded-full border border-[#9aa68b] px-3 py-1 text-[#34443a]/80">
            {t('catalog.categories.food')}
          </span>
          {t('planner.interests.foodUnavailable')}
        </p>
      </div>

      <FieldError id="planner-interests-error" message={error} />
      <p id="planner-interests-note" className="sr-only">
        {t('planner.interests.note')}
      </p>
    </>
  );
}

function StayStep({
  values,
  errors,
  headingRef,
  onChange,
}: Omit<PlannerStepContentProps, 'step' | 'onToggleInterest'>) {
  const { t } = useTranslation();
  const error = errors.accommodationType
    ? t(getPlannerErrorKey(errors.accommodationType))
    : undefined;
  const options = ACCOMMODATION_PREFERENCES.map((preference) => ({
    value: preference,
    label: t(getAccommodationPreferenceLabelKey(preference)),
  }));

  return (
    <>
      <StepHeading
        step="stay"
        titleKey="planner.stay.title"
        descriptionKey="planner.stay.description"
        headingRef={headingRef}
      />
      <ChoiceList
        name="planner-stay"
        labelledBy="planner-stay-heading"
        describedBy={error ? 'planner-stay-error' : undefined}
        options={options}
        value={values.accommodationType}
        onChange={(value) => onChange({ accommodationType: value as AccommodationType | 'any' })}
      />
      <FieldError id="planner-stay-error" message={error} />
      <Note>{t('planner.stay.note')}</Note>
    </>
  );
}

function TransportStep({
  values,
  errors,
  headingRef,
  onChange,
}: Omit<PlannerStepContentProps, 'step' | 'onToggleInterest'>) {
  const { t } = useTranslation();
  const error = errors.transportType ? t(getPlannerErrorKey(errors.transportType)) : undefined;
  const options = TRANSPORT_PREFERENCES.map((preference) => ({
    value: preference,
    label: t(getTransportPreferenceLabelKey(preference)),
    image: TRANSPORT_IMAGES[preference],
  }));

  return (
    <>
      <StepHeading
        step="transport"
        titleKey="planner.transport.title"
        descriptionKey="planner.transport.description"
        headingRef={headingRef}
      />
      <ChoiceList
        name="planner-transport"
        labelledBy="planner-transport-heading"
        describedBy={error ? 'planner-transport-error' : undefined}
        options={options}
        value={values.transportType}
        onChange={(value) => onChange({ transportType: value as TransportType | 'any' })}
      />
      <FieldError id="planner-transport-error" message={error} />
      <Note>{t('planner.transport.note')}</Note>
    </>
  );
}

export function PlannerStepContent(props: PlannerStepContentProps) {
  switch (props.step) {
    case 'dates':
      return <DatesStep {...props} />;
    case 'travelers':
      return <TravelersStep {...props} />;
    case 'budget':
      return <BudgetStep {...props} />;
    case 'interests':
      return <InterestsStep {...props} />;
    case 'stay':
      return <StayStep {...props} />;
    case 'transport':
      return <TransportStep {...props} />;
  }
}
