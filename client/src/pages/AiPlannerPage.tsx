import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router';
import { AI_AREAS, AI_BUDGETS, AI_CATEGORIES, AI_LIMITS, AI_STYLES } from '../../ai-api/contract';
import type {
  AiArea,
  AiBudget,
  AiCategory,
  AiDay,
  AiStyle,
  PlanRequest,
  PlanResponse,
} from '../../ai-api/contract';
import { AiSparkIcon } from '../components/ai/AiSparkIcon';
import { Reveal } from '../components/motion/Reveal';
import { PlaceMedia } from '../components/places/PlaceMedia';
import { Container } from '../components/ui/Container';
import { useAuth } from '../context/useAuth';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePlaces } from '../hooks/useCatalog';
import { buildFallbackPlan } from '../lib/ai/fallback';
import {
  PENDING_AI_PLAN_KEY,
  clearPendingAiPlan,
  readPendingAiPlan,
  defaultAiStartDate,
  saveAiPlanAsTrip,
  type PendingAiPlan,
} from '../lib/ai/saveAsTrip';
import { getTodayIsoDate } from '../lib/date';
import { getAreaLabelKey, getCategoryLabelKey, getDurationLabel } from '../lib/catalog';
import { AiRequestError, requestAiPlan } from '../services/ai/aiApi';
import type { Place } from '../types';
import '../components/ai/ai.css';

type Source = 'ai' | 'fallback';

interface Result {
  source: Source;
  summary: string;
  days: AiDay[];
  warnings: string[];
}

const STEP_KEYS = ['one', 'two', 'three'] as const;

function Chip({
  active,
  onClick,
  children,
  disabled,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      disabled={disabled && !active}
      onClick={onClick}
      className={`ai-chip ${active ? 'is-on' : ''}`}
    >
      {children}
    </button>
  );
}

function toggle<T>(list: T[], item: T): T[] {
  return list.includes(item) ? list.filter((value) => value !== item) : [...list, item];
}

export default function AiPlannerPage() {
  const { t, i18n } = useTranslation();
  usePageTitle();
  const lang: 'en' | 'ar' = i18n.language?.startsWith('ar') ? 'ar' : 'en';
  const { data: places } = usePlaces();
  const byId = useMemo(() => new Map(places.map((place) => [place.id, place] as const)), [places]);

  const [days, setDays] = useState(3);
  const [budget, setBudget] = useState<AiBudget>('balanced');
  const [interests, setInterests] = useState<AiCategory[]>([]);
  const [regions, setRegions] = useState<AiArea[]>([]);
  const [style, setStyle] = useState<AiStyle>('balanced');

  const [loading, setLoading] = useState<'all' | number | null>(null);
  const [pending] = useState(() => readPendingAiPlan());
  const [result, setResult] = useState<Result | null>(() =>
    pending
      ? {
          source: pending.source,
          summary: pending.summary,
          days: pending.days,
          warnings: pending.warnings,
        }
      : null,
  );
  const [errorText, setErrorText] = useState('');
  const [startDate, setStartDate] = useState(() => pending?.startDate ?? defaultAiStartDate());
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const { user, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();
  const resultRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const requestRef = useRef<PlanRequest | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  // A plan generated before signing in is kept in sessionStorage and cleared once shown.
  useEffect(() => {
    clearPendingAiPlan();
  }, []);

  async function saveAsTrip() {
    if (!result || saving || authLoading) return;
    setSaveError('');

    if (!user) {
      try {
        const pending: PendingAiPlan = { ...result, startDate };
        window.sessionStorage.setItem(PENDING_AI_PLAN_KEY, JSON.stringify(pending));
      } catch {
        // Without storage the plan is not kept; sign-in still works.
      }
      navigate('/login', { state: { from: '/ai-planner' } });
      return;
    }

    setSaving(true);
    try {
      const trip = await saveAiPlanAsTrip({
        title: t('ai.planner.save.tripTitle'),
        planDays: result.days,
        startDate,
        budget,
        interests,
        placesById: byId,
      });
      navigate(`/my-trip?trip=${encodeURIComponent(trip.id)}`);
    } catch (error) {
      if (error instanceof Error && 'code' in error && error.code === 'UNAUTHENTICATED') {
        navigate('/login', { state: { from: '/ai-planner' } });
        return;
      }
      setSaveError(t('ai.planner.save.error'));
    } finally {
      setSaving(false);
    }
  }

  function describeError(error: unknown): string {
    const code = error instanceof AiRequestError ? error.code : 'generic';
    const known = [
      'rate_limited',
      'not_configured',
      'unavailable',
      'timeout',
      'network',
      'bad_request',
    ];
    return t(`ai.planner.errors.${known.includes(code) ? code : 'generic'}`);
  }

  function currentRequest(): PlanRequest {
    return { days, budget, interests, regions, style, lang };
  }

  async function generate(dayIndex?: number) {
    if (loading !== null) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setErrorText('');
    setLoading(dayIndex ?? 'all');

    const base =
      dayIndex === undefined || !result
        ? currentRequest()
        : { ...(requestRef.current ?? currentRequest()) };
    const request: PlanRequest =
      dayIndex !== undefined && result
        ? {
            ...base,
            regenerate: {
              dayIndex,
              currentDays: result.days.map((day) => day.stops.map((stop) => stop.placeId)),
            },
          }
        : base;
    if (dayIndex === undefined) requestRef.current = request;

    try {
      const response: PlanResponse = await requestAiPlan(request, controller.signal);
      if (dayIndex !== undefined && result) {
        const replacement = response.days[0];
        if (!replacement) throw new AiRequestError('invalid_response', 'empty');
        setResult({
          ...result,
          warnings: [...new Set([...result.warnings, ...response.warnings])],
          days: result.days.map((day, index) =>
            index === dayIndex ? { ...replacement, day: day.day } : day,
          ),
        });
      } else {
        setResult({
          source: 'ai',
          summary: response.summary,
          days: response.days,
          warnings: response.warnings,
        });
      }
    } catch (error) {
      if (controller.signal.aborted) return;
      setErrorText(describeError(error));
      if (dayIndex !== undefined && result) {
        setErrorText(
          `${describeError(error)} ${t('ai.planner.errors.dayFailed', { day: dayIndex + 1 })}`,
        );
      } else {
        const fallback = buildFallbackPlan(places, request);
        if (fallback) {
          setResult({ source: 'fallback', summary: '', days: fallback.days, warnings: [] });
        } else {
          setResult(null);
          setErrorText(`${describeError(error)} ${t('ai.planner.errors.noPlan')}`);
        }
      }
    } finally {
      if (abortRef.current === controller) setLoading(null);
      window.setTimeout(() => resultRef.current?.focus({ preventScroll: false }), 50);
    }
  }

  const busy = loading !== null;

  const summaryParts = [
    t('ai.planner.form.daysValue', { count: days }),
    t(`planner.budget.tiers.${budget}.label`),
    t(`ai.planner.form.styles.${style}Hint`),
    ...regions.map((region) => t(getAreaLabelKey(region))),
  ];

  function scrollToForm() {
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    formRef.current?.querySelector<HTMLElement>('button, input')?.focus({ preventScroll: true });
  }

  return (
    <div className="yt-ivory yt-ai">
      {/* ------------------------------------------------------------- hero */}
      <header className="yt-dark relative isolate -mt-24 overflow-hidden bg-[#101C15] pb-14 pt-40 text-[#F4F2E9] md:-mt-28 md:pb-20 md:pt-44">
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-[radial-gradient(760px_360px_at_88%_-10%,rgba(182,206,103,0.20),transparent_70%),radial-gradient(620px_320px_at_10%_110%,rgba(182,206,103,0.08),transparent_70%)]"
        />
        <div aria-hidden="true" className="ai-hero-grid absolute inset-0 -z-10" />
        <div
          aria-hidden="true"
          className="ai-hero-photo absolute inset-x-0 bottom-0 -z-10 h-[72%]"
        />
        <div aria-hidden="true" className="ai-hero-fade absolute inset-x-0 bottom-0 -z-10 h-24" />
        <Container>
          <div className="grid gap-x-12 gap-y-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
            <div>
              <p className="ai-eyebrow flex items-center gap-2 text-[#B6CE67]">
                <AiSparkIcon className="size-4" />
                {t('ai.planner.eyebrow')}
              </p>
              <h1 className="type-display mt-4 max-w-2xl text-[#F4F2E9]">
                {t('ai.planner.title')}
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#F4F2E9]/75">
                {t('ai.planner.subtitle')}
              </p>
              <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#F4F2E9]/15 bg-[#F4F2E9]/5 px-3.5 py-1.5 text-[11px] tracking-wide text-[#F4F2E9]/70">
                <span className="size-1.5 rounded-full bg-[#B6CE67]" aria-hidden="true" />
                {t('ai.notice')}
              </p>
            </div>

            <ol className="ai-steps" aria-label={t('ai.planner.steps.label')}>
              {STEP_KEYS.map((key, index) => (
                <li key={key} className="ai-step">
                  <span className="ai-step__num" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="ai-step__text">
                    <span className="ai-step__title">{t(`ai.planner.steps.${key}.title`)}</span>
                    <span className="ai-step__body">{t(`ai.planner.steps.${key}.body`)}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </Container>
      </header>

      {/* --------------------------------------------------------- main area */}
      <Container className="max-w-[74rem] py-space-xl">
        <form
          ref={formRef}
          className="ai-panel scroll-mt-28"
          onSubmit={(event) => {
            event.preventDefault();
            void generate();
          }}
        >
          <div className="ai-panel__grid">
            <fieldset className="ai-field">
              <legend className="ai-label">{t('ai.planner.form.days')}</legend>
              <div className="mt-4 flex items-center gap-4">
                <button
                  type="button"
                  aria-label={t('ai.planner.form.daysLess')}
                  disabled={days <= AI_LIMITS.minDays}
                  onClick={() => setDays(days - 1)}
                  className="ai-stepper"
                >
                  −
                </button>
                <output aria-live="polite" className="ai-days">
                  {t('ai.planner.form.daysValue', { count: days })}
                </output>
                <button
                  type="button"
                  aria-label={t('ai.planner.form.daysMore')}
                  disabled={days >= AI_LIMITS.maxDays}
                  onClick={() => setDays(days + 1)}
                  className="ai-stepper"
                >
                  +
                </button>
              </div>
            </fieldset>

            <fieldset className="ai-field">
              <legend className="ai-label">{t('ai.planner.form.budget')}</legend>
              <div className="mt-4 flex flex-wrap gap-2">
                {AI_BUDGETS.map((item) => (
                  <Chip key={item} active={budget === item} onClick={() => setBudget(item)}>
                    {t(`planner.budget.tiers.${item}.label`)}
                  </Chip>
                ))}
              </div>
            </fieldset>

            <fieldset className="ai-field">
              <legend className="ai-label">{t('ai.planner.form.style')}</legend>
              <div className="mt-4 grid gap-2">
                {AI_STYLES.map((item) => (
                  <label key={item} className={`ai-style ${style === item ? 'is-on' : ''}`}>
                    <input
                      type="radio"
                      name="ai-style"
                      value={item}
                      checked={style === item}
                      onChange={() => setStyle(item)}
                      className="sr-only"
                    />
                    <span className="ai-style__dot" aria-hidden="true" />
                    <span className="font-medium">{t(`ai.planner.form.styles.${item}`)}</span>
                    <span className="ai-style__hint">
                      {t(`ai.planner.form.styles.${item}Hint`)}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className="ai-field">
              <legend className="ai-label">{t('ai.planner.form.interests')}</legend>
              <p className="mt-2 text-[13px] leading-relaxed text-[#3B4A3F]">
                {t('ai.planner.form.interestsHint')}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {AI_CATEGORIES.map((item) => (
                  <Chip
                    key={item}
                    active={interests.includes(item)}
                    onClick={() => setInterests(toggle(interests, item))}
                  >
                    {t(getCategoryLabelKey(item))}
                  </Chip>
                ))}
              </div>
            </fieldset>

            <fieldset className="ai-field ai-field--wide">
              <legend className="ai-label">{t('ai.planner.form.regions')}</legend>
              <p className="mt-2 text-[13px] leading-relaxed text-[#3B4A3F]">
                {t('ai.planner.form.regionsHint', { count: AI_LIMITS.maxRegions })}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {AI_AREAS.map((item) => (
                  <Chip
                    key={item}
                    active={regions.includes(item)}
                    disabled={regions.length >= AI_LIMITS.maxRegions}
                    onClick={() => setRegions(toggle(regions, item))}
                  >
                    {t(getAreaLabelKey(item))}
                  </Chip>
                ))}
              </div>
            </fieldset>
          </div>

          <div className="ai-panel__foot">
            <p className="ai-summary" aria-live="polite">
              <span className="ai-summary__label">{t('ai.planner.form.summaryLabel')}</span>
              {summaryParts.join(' · ')}
            </p>
            <button type="submit" disabled={busy} className="ai-cta">
              <AiSparkIcon className="size-4" />
              {loading === 'all' ? t('ai.planner.form.submitting') : t('ai.planner.form.submit')}
            </button>
          </div>
        </form>

        <div className="mt-space-lg scroll-mt-28" ref={resultRef} tabIndex={-1} aria-live="polite">
          {errorText && !result ? (
            <p role="alert" className="ai-alert">
              {errorText}
            </p>
          ) : null}

          {loading === 'all' ? (
            <div className="space-y-4" role="status">
              <p className="ai-label">{t('ai.planner.loading')}</p>
              {[0, 1, 2].map((item) => (
                <div key={item} className="ai-skeleton" />
              ))}
            </div>
          ) : null}

          {result && loading !== 'all' ? (
            <ResultView
              result={result}
              byId={byId}
              lang={lang}
              loading={loading}
              onRegenerateAll={() => void generate()}
              onRegenerateDay={(index) => void generate(index)}
              onRetryAi={() => void generate()}
              onEdit={scrollToForm}
              save={{
                startDate,
                minDate: getTodayIsoDate(),
                onStartDateChange: setStartDate,
                onSave: () => void saveAsTrip(),
                saving,
                error: saveError,
                signedIn: Boolean(user),
              }}
            />
          ) : null}

          {!result && !errorText && loading === null ? <EmptyState places={places} /> : null}
        </div>
      </Container>
    </div>
  );
}

/* ------------------------------------------------------------- empty state */

function EmptyState({ places }: { places: Place[] }) {
  const { t, i18n } = useTranslation();
  const ar = i18n.language?.startsWith('ar');
  const sample = places.slice(0, 3);

  return (
    <section className="ai-empty" aria-labelledby="ai-empty-title">
      <div className="ai-empty__grid">
        <div className="ai-empty__head">
          <p className="ai-label">{t('ai.planner.empty.eyebrow')}</p>
          <h2 id="ai-empty-title" className="type-section mt-2 text-[#101C15]">
            {t('ai.planner.empty.title')}
          </h2>
          <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[#3B4A3F]">
            {t('ai.planner.empty.body')}
          </p>

          <ul className="ai-empty__notes">
            {['note1', 'note2', 'note3'].map((key, index) => (
              <li key={key}>
                <span className="ai-empty__note-num" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                {t(`ai.planner.empty.${key}`)}
              </li>
            ))}
          </ul>
        </div>

        {sample.length >= 2 ? (
          <aside className="ai-preview" aria-label={t('ai.planner.empty.previewTitle')}>
            <div className="ai-preview__head">
              <span className="ai-preview__tag">{t('ai.planner.empty.previewTag')}</span>
              <span className="ai-preview__title">{t('ai.planner.empty.previewTitle')}</span>
            </div>
            <ol className="ai-preview__list">
              {sample.map((place, index) => (
                <li key={place.id} className="ai-preview__row">
                  <span className="ai-preview__num" aria-hidden="true">
                    {index + 1}
                  </span>
                  <PlaceMedia place={place} sizes="72px" className="ai-preview__media" />
                  <span className="ai-preview__text">
                    <span className="ai-preview__name">
                      {ar && place.name.ar ? place.name.ar : place.name.en}
                    </span>
                    <span className="ai-preview__area">{t(getAreaLabelKey(place.area))}</span>
                  </span>
                </li>
              ))}
            </ol>
            <p className="ai-preview__note">{t('ai.planner.empty.previewNote')}</p>
          </aside>
        ) : null}
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------- result */

function ResultView({
  result,
  byId,
  lang,
  loading,
  onRegenerateAll,
  onRegenerateDay,
  onRetryAi,
  onEdit,
  save,
}: {
  result: Result;
  byId: Map<string, Place>;
  lang: 'en' | 'ar';
  loading: 'all' | number | null;
  onRegenerateAll: () => void;
  onRegenerateDay: (index: number) => void;
  onRetryAi: () => void;
  onEdit: () => void;
  save: {
    startDate: string;
    minDate: string;
    onStartDateChange: (value: string) => void;
    onSave: () => void;
    saving: boolean;
    error: string;
    signedIn: boolean;
  };
}) {
  const { t } = useTranslation();
  const busy = loading !== null;
  const stops = result.days.reduce((total, day) => total + day.stops.length, 0);

  return (
    <div className="space-y-6">
      <div className="ai-result-head">
        <div>
          <p className="ai-label">{t('ai.planner.result.title')}</p>
          <h2 className="type-section mt-2 text-[#101C15]">
            {t('ai.planner.form.daysValue', { count: result.days.length })} ·{' '}
            {t('ai.planner.result.stops', { count: stops })}
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className={`ai-source ${result.source === 'ai' ? 'is-ai' : ''}`}>
            <span className="ai-source__dot" aria-hidden="true" />
            {t(
              result.source === 'ai'
                ? 'ai.planner.banner.shortAi'
                : 'ai.planner.banner.shortFallback',
            )}
          </span>
          <button type="button" disabled={busy} onClick={onEdit} className="ai-ghost">
            {t('ai.planner.result.edit')}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={result.source === 'ai' ? onRegenerateAll : onRetryAi}
            className="ai-ghost"
          >
            {t(
              result.source === 'ai'
                ? 'ai.planner.result.regenerateAll'
                : 'ai.planner.result.tryAi',
            )}
          </button>
        </div>
      </div>

      {result.source === 'fallback' ? (
        <p className="ai-note">{t('ai.planner.banner.fallback')}</p>
      ) : null}

      {result.warnings.length > 0 ? (
        <p className="ai-note">{t('ai.planner.banner.warnings')}</p>
      ) : null}

      {result.summary ? <p className="ai-result-summary">{result.summary}</p> : null}

      <ol className="ai-days-list">
        {result.days.map((day, dayIndex) => (
          <li key={day.day}>
            <Reveal delay={dayIndex * 0.04}>
              <article className="ai-day">
                <header className="ai-day__head">
                  <div>
                    <p className="ai-day__label">{t('ai.planner.result.day', { day: day.day })}</p>
                    {day.title ? <h3 className="ai-day__title">{day.title}</h3> : null}
                  </div>
                  <div className="ai-day__actions">
                    <span className="ai-day__count">
                      {t('ai.planner.result.stops', { count: day.stops.length })}
                    </span>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => onRegenerateDay(dayIndex)}
                      className="ai-ghost ai-ghost--sm"
                    >
                      {loading === dayIndex
                        ? t('ai.planner.loadingDay', { day: day.day })
                        : t('ai.planner.result.regenerateDay')}
                    </button>
                  </div>
                </header>

                <ol className="ai-timeline">
                  {day.stops.map((stop, stopIndex) => {
                    const place = byId.get(stop.placeId);
                    if (!place) return null;
                    return (
                      <StopRow
                        key={stop.placeId}
                        place={place}
                        why={stop.why}
                        index={stopIndex + 1}
                        last={stopIndex === day.stops.length - 1}
                        lang={lang}
                      />
                    );
                  })}
                </ol>
              </article>
            </Reveal>
          </li>
        ))}
      </ol>

      <section className="ai-save" aria-labelledby="ai-save-title">
        <div>
          <h3 id="ai-save-title" className="ai-save__title">
            {t('ai.planner.save.title')}
          </h3>
          <p className="ai-save__hint">
            {t(save.signedIn ? 'ai.planner.save.hint' : 'ai.planner.save.hintSignedOut')}
          </p>
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1 text-sm">
            <span className="ai-save__label">{t('ai.planner.save.startDate')}</span>
            <input
              type="date"
              value={save.startDate}
              min={save.minDate}
              onChange={(event) => {
                if (event.target.value) save.onStartDateChange(event.target.value);
              }}
              className="ai-save__date"
            />
          </label>
          <button
            type="button"
            disabled={busy || save.saving}
            onClick={save.onSave}
            className="ai-save__button"
          >
            {save.saving
              ? t('ai.planner.save.saving')
              : t(save.signedIn ? 'ai.planner.save.button' : 'ai.planner.save.buttonSignedOut')}
          </button>
        </div>
        {save.error ? (
          <p role="alert" className="ai-save__error">
            {save.error}
          </p>
        ) : null}
      </section>
    </div>
  );
}

function StopRow({
  place,
  why,
  index,
  last,
  lang,
}: {
  place: Place;
  why: string;
  index: number;
  last: boolean;
  lang: 'en' | 'ar';
}) {
  const { t } = useTranslation();
  const name = lang === 'ar' && place.name.ar ? place.name.ar : place.name.en;
  const desc =
    (lang === 'ar' && place.description?.ar ? place.description.ar : place.description?.en) ?? '';
  const snippet = desc.length > 150 ? `${desc.slice(0, 149).trimEnd()}…` : desc;
  const duration = getDurationLabel(place.avgVisitMinutes);
  return (
    <li className="ai-stop">
      <div className="ai-stop__rail" aria-hidden="true">
        <span className="ai-stop__num">{index}</span>
        {!last ? <span className="ai-stop__line" /> : null}
      </div>
      <PlaceMedia place={place} sizes="140px" className="ai-stop__media" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h4 className="ai-stop__name">{name}</h4>
          <span className="ai-tag">{t(getAreaLabelKey(place.area))}</span>
        </div>
        <p className="ai-stop__why">
          <span className="ai-stop__why-label">{t('ai.planner.result.why')}</span>
          {why || t('ai.planner.result.whyFallback')}
        </p>
        {snippet ? <p className="ai-stop__desc">{snippet}</p> : null}
        <div className="ai-stop__meta">
          {duration ? (
            <span>
              {t('ai.planner.result.visit', { duration: t(duration.key, duration.values) })}
            </span>
          ) : null}
          <Link to={`/places/${place.slug}`} className="ai-stop__link">
            {t('ai.planner.result.viewPlace')}{' '}
            <span aria-hidden="true" className="inline-block rtl:rotate-180">
              →
            </span>
          </Link>
        </div>
      </div>
    </li>
  );
}
