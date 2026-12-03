import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { PLANNER_STEPS } from '../../types';
import { useTripPlanner } from '../../hooks/useTripPlanner';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';
import { ArrowLeftIcon, ArrowRightIcon } from '../ui/icons';
import { PlannerProgress } from './PlannerProgress';
import { PlannerStepContent } from './PlannerStepContent';
import { BoardingPass } from './BoardingPass';
import { StageBackdrop } from './stage/StageBackdrop';
import { RoutePanel } from './stage/RoutePanel';
import './stage/stage.css';

const FOCUS =
  'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2F5A3A]';

export function PlannerWizard() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const planner = useTripPlanner();
  const reduce = useReducedMotion();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);
  const [resetOpen, setResetOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const stepIndex = PLANNER_STEPS.indexOf(planner.step);
  const isLastStep = stepIndex === PLANNER_STEPS.length - 1;
  const [track, setTrack] = useState<{ index: number; direction: 1 | -1 }>({
    index: stepIndex,
    direction: 1,
  });
  if (track.index !== stepIndex) {
    setTrack({ index: stepIndex, direction: stepIndex > track.index ? 1 : -1 });
  }
  const direction = track.direction;

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }

    headingRef.current?.focus({ preventScroll: true });
  }, [stepIndex]);

  async function runGenerate(): Promise<void> {
    const result = await planner.generate();

    if (result.ok) {
      navigate(`/my-trip?trip=${encodeURIComponent(result.trip.id)}`);
      return;
    }

    if (result.reason === 'unauthenticated') {
      // The answers are already saved in this browser, so the planner resumes after sign-in.
      navigate('/login', { state: { from: '/plan' } });
      return;
    }

    if (result.reason === 'validation') {
      headingRef.current?.focus();
    }
  }

  function handleGenerate(): void {
    if (planner.hasExistingDraft) {
      setConfirmOpen(true);
      return;
    }

    void runGenerate();
  }

  function handleConfirmGenerate(): void {
    setConfirmOpen(false);
    void runGenerate();
  }

  function handleNext(): void {
    if (isLastStep) {
      handleGenerate();
      return;
    }

    planner.goNext();
  }

  function handleReset(): void {
    planner.reset();
    setResetOpen(false);
  }

  const generateErrorText =
    planner.generateError === 'no-matches'
      ? t('planner.summary.noMatches')
      : t('planner.summary.error');

  return (
    <section
      aria-labelledby="planner-heading"
      className="planner-stage relative -mt-24 min-h-[100svh] overflow-clip yt-ivory bg-[#eae9df] text-[#101C15] md:-mt-28"
    >
      <StageBackdrop stepIndex={stepIndex} direction={direction} />

      <div className="relative z-10 mx-auto flex min-h-[100svh] w-full max-w-[1280px] flex-col px-5 pt-24 md:px-10 md:pt-32">
        <h1 id="planner-heading" className="sr-only">
          {t('planner.title')}
        </h1>

        <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b border-[#9aa68b] pb-5">
          <p className="flex items-center gap-3 type-label tracking-[0.22em] text-[#2F5A3A]">
            <span>{t('planner.eyebrow')}</span>
            <span className="h-px w-7 bg-[#101C15]/20" aria-hidden="true" />
            <span className="tracking-[0.18em] text-[#34443a]">
              {t('planner.stepLabel', { current: stepIndex + 1, total: PLANNER_STEPS.length })}
            </span>
          </p>
          <button
            type="button"
            onClick={() => setResetOpen(true)}
            className={`cursor-pointer type-small text-[#34443a] underline-offset-4 transition-colors hover:text-[#2F5A3A] hover:underline ${FOCUS}`}
          >
            {t('planner.reset')}
          </button>
        </header>

        <div className="grid flex-1 grid-cols-1 content-center items-start gap-9 py-8 md:py-11 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            {planner.generateError ? (
              <p
                role="alert"
                className="mb-8 rounded-[10px] border border-[#a33b2a]/35 bg-[#a33b2a]/[0.05] px-4 py-3 type-small text-[#8f3323]"
              >
                {generateErrorText}
              </p>
            ) : null}

            <div aria-busy={planner.isSubmitting} className="min-h-[20rem]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={planner.step}
                  initial={reduce ? { opacity: 0 } : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, y: -10 }}
                  transition={{ duration: reduce ? 0.15 : 0.45, ease: [0.16, 1, 0.3, 1] }}
                >
                  <PlannerStepContent
                    step={planner.step}
                    values={planner.values}
                    errors={planner.errors}
                    headingRef={headingRef}
                    onChange={planner.updateValues}
                    onToggleInterest={planner.toggleInterest}
                  />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div className="lg:col-span-5">
            <RoutePanel values={planner.values} stepIndex={stepIndex} />
          </div>
        </div>

        {isLastStep ? (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="pb-8"
          >
            <BoardingPass
              values={planner.values}
              savedPlaceIds={planner.savedPlaceIds}
              draftStatus={planner.draftStatus}
              includeSavedPlaces={planner.includeSavedPlaces}
              isSubmitting={planner.isSubmitting}
              generateError={planner.generateError}
              hasExistingDraft={planner.hasExistingDraft}
              isRegenerating={planner.isRegenerating}
              onIncludeSavedPlacesChange={planner.setIncludeSavedPlaces}
              onGenerate={handleGenerate}
            />
          </motion.div>
        ) : null}

        <div className="sticky bottom-0 z-20 -mx-5 mt-auto border-t border-[#9aa68b] bg-[#eae9df]/92 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 backdrop-blur-md md:-mx-10 md:px-10">
          <div className="mx-auto flex w-full max-w-[1280px] flex-wrap items-center gap-x-4 gap-y-3 lg:flex-nowrap lg:gap-8">
            <button
              type="button"
              onClick={planner.goBack}
              disabled={stepIndex === 0}
              className={`group order-1 inline-flex min-h-11 cursor-pointer items-center justify-center gap-2.5 rounded-full border border-[#7f8c70] px-5 type-button text-[0.9rem] text-[#101C15] transition-colors hover:border-[#2F5A3A] hover:text-[#2F5A3A] disabled:pointer-events-none disabled:opacity-25 ${FOCUS}`}
            >
              <ArrowLeftIcon className="size-4 transition-transform group-hover:-translate-x-0.5 rtl:rotate-180 rtl:group-hover:translate-x-0.5" />
              {t('planner.navigation.back')}
            </button>

            <div className="order-3 w-full min-w-0 lg:order-2 lg:flex-1">
              <PlannerProgress
                currentStep={planner.step}
                values={planner.values}
                onStepSelect={planner.goToStep}
              />
            </div>

            <button
              type="button"
              onClick={handleNext}
              disabled={planner.isSubmitting}
              className={`group order-2 ms-auto inline-flex min-h-11 cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[#101C15] px-6 type-button text-[0.9rem] font-semibold text-[#F4F2E9] transition-[background-color,box-shadow] hover:bg-[#1b3325] hover:shadow-[0_14px_34px_-16px_rgba(16,28,21,0.65)] disabled:cursor-progress disabled:opacity-60 sm:px-8 lg:order-3 lg:ms-0 ${FOCUS}`}
            >
              {isLastStep
                ? planner.isSubmitting
                  ? t('planner.navigation.generating')
                  : planner.isRegenerating
                    ? t('planner.navigation.regenerate')
                    : t('planner.navigation.generate')
                : t('planner.navigation.continue')}
              {isLastStep ? null : (
                <ArrowRightIcon className="size-4 transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5" />
              )}
            </button>
          </div>
        </div>
      </div>

      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title={t('planner.resetTitle')}
        description={t('planner.resetDescription')}
        closeLabel={t('common.close')}
        size="sm"
        footer={
          <>
            <Button type="button" variant="secondary" size="sm" onClick={() => setResetOpen(false)}>
              {t('planner.resetCancel')}
            </Button>
            <Button type="button" variant="primary" size="sm" onClick={handleReset}>
              {t('planner.resetConfirm')}
            </Button>
          </>
        }
      />

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title={
          planner.isRegenerating
            ? t('planner.summary.confirmGeneratedTitle')
            : t('planner.summary.confirmTitle')
        }
        description={
          planner.isRegenerating
            ? t('planner.summary.confirmGeneratedDescription')
            : t('planner.summary.confirmDescription')
        }
        closeLabel={t('common.close')}
        size="sm"
        footer={
          <>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => setConfirmOpen(false)}
            >
              {t('planner.summary.confirmCancel')}
            </Button>
            <Button type="button" variant="primary" size="sm" onClick={handleConfirmGenerate}>
              {planner.isRegenerating
                ? t('planner.summary.confirmGeneratedAction')
                : t('planner.summary.confirmAction')}
            </Button>
          </>
        }
      />
    </section>
  );
}
