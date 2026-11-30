import { useState } from 'react';
import type { CSSProperties, ComponentType } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import { Container } from '../components/ui/Container';
import { cn } from '../lib/cn';
import { about, isPlaceholder } from '../data/about';
import { useGitHubActivity } from '../components/about/useGitHubActivity';
import { DrawCanvas } from '../components/about/DrawCanvas';
import type { DrawTool } from '../components/about/DrawCanvas';
import { EgyptianCat } from '../components/about/EgyptianCat';
import { PageDecor } from '../components/about/Shapes';
import {
  ArrowOutIcon,
  CheckIcon,
  EraserIcon,
  MarkerIcon,
  PenIcon,
  Scribble,
  StarBurst,
  TrashIcon,
} from '../components/about/Doodles';
import '../components/about/about.css';

const COLORS = [
  { id: 'pony', value: '#ff4fbf', label: 'Pink' },
  { id: 'lichen', value: '#5cdfea', label: 'Cyan' },
  { id: 'tang', value: '#ff985a', label: 'Orange' },
  { id: 'lapis', value: '#6b5bd2', label: 'Violet' },
  { id: 'mustard', value: '#f5ef34', label: 'Yellow' },
  { id: 'ink', value: '#14110f', label: 'Ink' },
] as const;

const TOOLS: Array<{ id: DrawTool; labelKey: string; Icon: ComponentType<{ className?: string }> }> = [
  { id: 'marker', labelKey: 'about.toolMarker', Icon: MarkerIcon },
  { id: 'pen', labelKey: 'about.toolPen', Icon: PenIcon },
  { id: 'eraser', labelKey: 'about.toolEraser', Icon: EraserIcon },
];

function timeAgo(iso: string, language: string): string {
  const days = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 86_400_000));
  const ar = language === 'ar';
  if (days === 0) return ar ? 'النهاردة' : 'today';
  if (days === 1) return ar ? 'امبارح' : 'yesterday';
  if (days < 30) return ar ? `من ${days} يوم` : `${days} days ago`;
  const months = Math.round(days / 30);
  if (months < 12) return ar ? `من ${months} شهر` : `${months} months ago`;
  return ar ? `من ${Math.round(months / 12)} سنة` : `${Math.round(months / 12)} years ago`;
}

export default function AboutPage() {
  const { t, i18n } = useTranslation();
  const reduce = useReducedMotion();
  const [excited, setExcited] = useState(false);
  const [drawMode, setDrawMode] = useState(false);
  const [tool, setTool] = useState<DrawTool>('marker');
  const [color, setColor] = useState<string>(COLORS[0].value);
  const [clearToken, setClearToken] = useState(0);
  const github = useGitHubActivity(about.githubUsername);

  const rise = (delay = 0) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 10 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.5, ease: 'easeOut' as const, delay },
        };

  const reveal = (delay = 0) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 18 },
          whileInView: { opacity: 1, y: 0 },
          viewport: { once: true, amount: 0.2 },
          transition: { duration: 0.55, ease: 'easeOut' as const, delay },
        };

  const chip = (label: string, tone: string, index: number) => (
    <motion.span
      key={label}
      className={cn('about-chip about-chip--hover', `about-chip--${tone}`)}
      initial={reduce ? false : { opacity: 0, y: 7, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.34, delay: 0.5 + index * 0.055, ease: 'easeOut' }}
    >
      {label}
    </motion.span>
  );

  return (
    <div className="yt-about" onMouseEnter={() => setExcited(true)}>
      <PageDecor />
      <div className="yt-about__content">
        <Container className="py-8 md:py-12">
          <div className="mx-auto max-w-[44rem]">
            {/* -------------------------------------------------- portrait row */}
            <div className="flex flex-wrap items-end gap-x-5 gap-y-4">
              <motion.div
                {...rise(0.05)}
                className="relative shrink-0"
                onMouseEnter={() => setExcited(true)}
                onMouseLeave={() => setExcited(false)}
              >
                <div className="about-portrait relative h-24 w-24 overflow-hidden md:h-28 md:w-28">
                  <img
                    src={about.avatarUrl}
                    alt={about.name}
                    width={400}
                    height={400}
                    loading="eager"
                    className="h-full w-full object-cover"
                  />
                </div>
                <StarBurst className="absolute -end-2 -top-2 h-6 w-6 rotate-12 text-[color:var(--pony)]" />
              </motion.div>

              <motion.div {...rise(0.1)} className="relative">
                <h1 className="about-serif text-[2.6rem] sm:text-5xl md:text-[3.4rem]">{about.name}</h1>
                <div className="mt-1 flex flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-2">
                  <span className="about-mono whitespace-nowrap">{t('about.roleFull')}</span>
                  <span className="hidden h-1.5 w-1.5 rounded-full sm:block" style={{ background: 'var(--pony)' }} aria-hidden="true" />
                  <span className="about-mono whitespace-nowrap">{t('about.ossBadge')}</span>
                </div>
              </motion.div>

              <motion.div {...rise(0.15)} className="ms-auto">
                <EgyptianCat excited={excited} className="h-28 w-28 md:h-36 md:w-36" />
              </motion.div>
            </div>

            {/* -------------------------------------------------- annotations */}
            <motion.div {...rise(0.2)} className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
              {about.links.map((link) => {
                const placeholder = isPlaceholder(link.href);
                const body = (
                  <>
                    <span
                      className="inline-block h-2 w-2 shrink-0 rounded-full"
                      style={{ background: 'currentColor' }}
                      aria-hidden="true"
                    />
                    <span>{t(link.labelKey)}</span>
                    <ArrowOutIcon className="h-3 w-3 opacity-60" />
                  </>
                );
                return placeholder ? (
                  <span
                    key={link.id}
                    className={cn('about-anno', `about-chip--${link.tone}`)}
                    style={{ opacity: 0.85, textDecoration: 'underline dotted' }}
                    title={link.display}
                  >
                    {body}
                  </span>
                ) : (
                  <a
                    key={link.id}
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    className={cn('about-anno', `about-chip--${link.tone}`)}
                    onMouseEnter={() => setExcited(true)}
                    onMouseLeave={() => setExcited(false)}
                  >
                    {body}
                  </a>
                );
              })}
            </motion.div>

            {/* -------------------------------------------------------- copy */}
            <motion.div {...rise(0.25)} className="mt-7">
              <p className="text-[16.5px] leading-[1.7] md:text-[17.5px]">{t('about.bioLead')}</p>

              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <span className="about-mono me-1">{t('about.frontLabel')}</span>
                {about.stack.front.map((entry, index) => chip(entry.label, entry.tone, index))}
              </div>
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                <span className="about-mono me-1">{t('about.backLabel')}</span>
                {about.stack.back.map((entry, index) => chip(entry.label, entry.tone, index + 3))}
              </div>

              <p className="about-soft mt-4 max-w-[40rem] text-[15px] italic leading-[1.7]">{t('about.bio3')}</p>
            </motion.div>

            {/* ----------------------------------------------------- currently */}
            <motion.div {...rise(0.3)} className="mt-6 flex flex-wrap items-center gap-2">
              <span className="about-mono">{t('about.currently')}</span>
              <a
                className="about-pill about-chip--tang"
                href={about.links[1].href}
                target="_blank"
                rel="noreferrer"
                onMouseEnter={() => setExcited(true)}
                onMouseLeave={() => setExcited(false)}
              >
                YourTrip
              </a>
              <span className="about-mono ms-2">{t('about.also')}</span>
              <a
                className="about-pill about-chip--lichen"
                href={about.links[0].href}
                target="_blank"
                rel="noreferrer"
              >
                GitHub
              </a>
              {!isPlaceholder(about.links[2].href) ? (
                <a className="about-pill about-chip--pony" href={about.links[2].href}>
                  Email
                </a>
              ) : null}
            </motion.div>

            {/* -------------------------------------------------- open source */}
            <motion.section {...reveal(0.05)} className="mt-10">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="about-mono">{t('about.ossHeading')}</h2>
                <span className="about-hand text-base" style={{ color: 'var(--pony)' }}>
                  {t('about.ossNote')}
                </span>
              </div>
              <ul className="mt-1">
                {about.oss.map((item) => (
                  <li key={item.url} className="about-rule flex flex-wrap items-baseline justify-between gap-2 border-b py-2.5">
                    <a href={item.url} target="_blank" rel="noreferrer" className="about-link min-w-0 flex-1 text-[15px] leading-snug">
                      <span className="about-chip about-chip--lapis me-2">{item.repo}</span>
                      {item.title}
                    </a>
                    <span className="about-mono">
                      {item.state} · {item.date}
                    </span>
                  </li>
                ))}
              </ul>
              <p className="about-soft mt-2 text-[13px] leading-relaxed">{t('about.ossLine')}</p>
            </motion.section>

            {/* -------------------------------------------------- latest work */}
            <motion.section {...reveal(0.05)} className="mt-9">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="about-mono">{t('about.workHeading')}</h2>
                <a href={`https://github.com/${about.githubUsername}`} target="_blank" rel="noreferrer" className="about-mono hover:underline">
                  {t('about.workAll')} ↗
                </a>
              </div>
              <ul className="mt-1">
                {github.status === 'loading' ? (
                  <li className="about-soft py-2.5 text-sm">{t('about.githubLoading')}</li>
                ) : null}
                {github.status === 'error' ? (
                  <li className="about-soft py-2.5 text-sm">{t('about.githubError')}</li>
                ) : null}
                {github.status === 'empty' ? (
                  <li className="about-soft py-2.5 text-sm">{t('about.githubEmpty')}</li>
                ) : null}
                {github.status === 'ready'
                  ? github.repos.slice(0, 4).map((repo) => (
                      <li key={repo.id} className="about-rule flex flex-wrap items-baseline justify-between gap-2 border-b py-2.5">
                        <a href={repo.url} target="_blank" rel="noreferrer" className="about-link text-[15px] font-medium">
                          {repo.name}
                        </a>
                        <span className="about-mono">
                          {repo.language ? `${repo.language} · ` : ''}
                          {timeAgo(repo.pushedAt, i18n.language)}
                        </span>
                      </li>
                    ))
                  : null}
              </ul>
            </motion.section>

            {/* ------------------------------------------------------ details */}
            <motion.div {...reveal(0.05)} className="mt-6 flex flex-wrap items-center gap-1.5">
              {isPlaceholder(about.location) ? (
                <span className="about-chip about-chip--mustard" style={{ borderStyle: 'dashed' }}>
                  {t('about.phLocation')}
                </span>
              ) : (
                <span className="about-chip about-chip--mustard">{about.location}</span>
              )}
              {isPlaceholder(about.education) ? (
                <span className="about-chip about-chip--mustard" style={{ borderStyle: 'dashed' }}>
                  {t('about.phEducation')}
                </span>
              ) : (
                <span className="about-chip about-chip--mustard">{about.education}</span>
              )}
              {isPlaceholder(about.availability) ? (
                <span className="about-chip about-chip--mustard" style={{ borderStyle: 'dashed' }}>
                  {t('about.phAvailability')}
                </span>
              ) : (
                <span className="about-chip about-chip--mustard">{about.availability}</span>
              )}
            </motion.div>

            <motion.div {...reveal(0.08)} className="mt-6">
              <div className="max-w-[16rem]">
                <Scribble className="text-[color:var(--pony)]" />
              </div>
              <p className="about-hand mt-1 text-xl">{t('about.signoff')}</p>
              <p className="about-soft mt-1 text-[11px] leading-relaxed">{t('about.editHint')}</p>
            </motion.div>
          </div>
        </Container>
      </div>

      <DrawCanvas active={drawMode} tool={tool} color={color} clearToken={clearToken} />

      <div className="fixed bottom-4 end-4 z-40 flex flex-col items-end gap-1">
        {!drawMode ? (
          <span className="about-hand hidden text-base sm:block" style={{ color: 'var(--pony)' }}>
            {t('about.toolHint')}
          </span>
        ) : null}
        <div className="about-toolbar flex max-w-[92vw] items-center gap-1 px-2 py-1.5">
          <button
            type="button"
            onClick={() => setDrawMode((value) => !value)}
            aria-pressed={drawMode}
            title={drawMode ? t('about.drawOff') : t('about.drawOn')}
            className="about-tool"
          >
            {drawMode ? <CheckIcon className="h-4 w-4" /> : <PenIcon className="h-4 w-4" />}
            <span className="sr-only">{drawMode ? t('about.drawOff') : t('about.drawOn')}</span>
          </button>

          {drawMode ? (
            <>
              <span className="mx-0.5 h-5 w-px bg-[rgba(20,17,15,0.18)]" aria-hidden="true" />
              {TOOLS.map(({ id, labelKey, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTool(id)}
                  aria-pressed={tool === id}
                  title={t(labelKey)}
                  className="about-tool"
                >
                  <Icon className="h-4 w-4" />
                  <span className="sr-only">{t(labelKey)}</span>
                </button>
              ))}
              <span className="mx-0.5 h-5 w-px bg-[rgba(20,17,15,0.18)]" aria-hidden="true" />
              <div role="group" aria-label={t('about.colourLabel')} className="flex items-center gap-1 px-0.5">
                {COLORS.map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => {
                      setColor(entry.value);
                      if (tool === 'eraser') setTool('marker');
                    }}
                    aria-pressed={color === entry.value}
                    aria-label={entry.label}
                    title={entry.label}
                    className="about-swatch"
                    style={{ background: entry.value } as CSSProperties}
                  />
                ))}
              </div>
              <span className="mx-0.5 h-5 w-px bg-[rgba(20,17,15,0.18)]" aria-hidden="true" />
              <button type="button" onClick={() => setClearToken((value) => value + 1)} title={t('about.clearAll')} className="about-tool">
                <TrashIcon className="h-4 w-4" />
                <span className="sr-only">{t('about.clearAll')}</span>
              </button>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}
