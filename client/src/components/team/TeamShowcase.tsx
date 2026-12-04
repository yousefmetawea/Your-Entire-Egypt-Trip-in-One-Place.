import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { TEAM } from '../../data/team';
import type { TeamMember } from '../../data/team';
import { motionEase } from '../../lib/motion';
import { TeamPortrait } from './TeamPortrait';
import { useLocalized } from './useLocalized';

export interface TeamShowcaseProps {
  active: number;
  onChange: (index: number) => void;
}

const DESKTOP = '(min-width: 1024px)';
const pad = (n: number) => String(n).padStart(2, '0');

function useIsDesktop(): boolean {
  const [desktop, setDesktop] = useState(() =>
    typeof window === 'undefined' ? true : window.matchMedia(DESKTOP).matches,
  );
  useEffect(() => {
    const mq = window.matchMedia(DESKTOP);
    const on = () => setDesktop(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return desktop;
}

const LINKEDIN_PATH =
  'M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z';
const GITHUB_PATH =
  'M12 .3a12 12 0 0 0-3.8 23.38c.6.12.83-.26.83-.57v-2c-3.34.72-4.04-1.6-4.04-1.6-.55-1.4-1.34-1.76-1.34-1.76-1.08-.74.09-.73.09-.73 1.2.09 1.83 1.24 1.83 1.24 1.07 1.83 2.8 1.3 3.49 1 .1-.78.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.14-.3-.54-1.52.1-3.18 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.28-1.55 3.29-1.23 3.29-1.23.64 1.66.24 2.88.12 3.18a4.65 4.65 0 0 1 1.23 3.22c0 4.61-2.8 5.63-5.48 5.92.42.36.81 1.1.81 2.22v3.29c0 .32.22.7.83.58A12 12 0 0 0 12 .3Z';

function SocialLinks({ member }: { member: TeamMember }) {
  const { t } = useTranslation();
  const pick = useLocalized();
  const name = pick(member.name);
  const items = [
    {
      key: 'linkedin',
      href: member.links?.linkedin,
      label: t('team.linkedinLabel', { name }),
      path: LINKEDIN_PATH,
    },
    {
      key: 'github',
      href: member.links?.github,
      label: t('team.githubLabel', { name }),
      path: GITHUB_PATH,
    },
  ].filter((item): item is typeof item & { href: string } => Boolean(item.href));
  if (items.length === 0) return null;
  return (
    <ul className="tw__links">
      {items.map((item) => (
        <li key={item.key}>
          <a
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={item.label}
            title={item.label}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
              <path fill="currentColor" d={item.path} />
            </svg>
          </a>
        </li>
      ))}
    </ul>
  );
}

function Details({
  member,
  index,
  reduce,
  large,
}: {
  member: TeamMember;
  index: number;
  reduce: boolean;
  large?: boolean;
}) {
  const { t } = useTranslation();
  const pick = useLocalized();
  const y = reduce ? 0 : 16;
  const item = (delay: number) => ({
    initial: { opacity: 0, y },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, transition: { duration: reduce ? 0 : 0.15 } },
    transition: { duration: reduce ? 0 : 0.55, delay: reduce ? 0 : delay, ease: motionEase },
  });
  return (
    <div className="tw__info">
      <motion.p className="tw__count" {...item(0.15)}>
        {t('team.memberOf', { index: pad(index + 1), total: pad(TEAM.length) })}
      </motion.p>
      <motion.h3 className="tw__name" {...item(0.22)}>
        {pick(member.name)}
      </motion.h3>
      <motion.p className="tw__role" {...item(0.3)}>
        {pick(member.role)}
      </motion.p>
      {member.badge ? (
        <motion.p className="tw__badge" {...item(0.33)}>
          {pick(member.badge)}
        </motion.p>
      ) : null}
      {member.bio ? (
        <motion.p className="tw__bio" {...item(0.36)}>
          {pick(member.bio)}
        </motion.p>
      ) : null}
      {member.links ? (
        <motion.div {...item(0.34)}>
          <SocialLinks member={member} />
        </motion.div>
      ) : null}
      {member.skills && member.skills.length > 0 && !large ? (
        <motion.ul className="tw__skills" aria-label={t('team.skillsLabel')} {...item(0.42)}>
          {member.skills.map((skill) => (
            <li key={skill}>
              <bdi>{skill}</bdi>
            </li>
          ))}
        </motion.ul>
      ) : null}
    </div>
  );
}

export function TeamShowcase({ active, onChange }: TeamShowcaseProps) {
  const { t } = useTranslation();
  const pick = useLocalized();
  const reduce = useReducedMotion() ?? false;
  const desktop = useIsDesktop();
  // Precedence: a mouse hover previews a member, a click locks one. Leaving the wall drops the preview.
  const [preview, setPreview] = useState<number | null>(null);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const shown = desktop ? (preview ?? active) : active;

  function lock(index: number, focus = false) {
    onChange(index);
    setPreview(null);
    if (focus) refs.current[index]?.focus();
  }

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    const last = TEAM.length - 1;
    const rtl = document.documentElement.dir === 'rtl';
    const from = refs.current.findIndex((el) => el === document.activeElement);
    const base = from >= 0 ? from : active;
    let next = -1;
    if (event.key === (rtl ? 'ArrowLeft' : 'ArrowRight') || event.key === 'ArrowDown')
      next = base === last ? 0 : base + 1;
    if (event.key === (rtl ? 'ArrowRight' : 'ArrowLeft') || event.key === 'ArrowUp')
      next = base === 0 ? last : base - 1;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = last;
    if (next >= 0) {
      event.preventDefault();
      lock(next, true);
    }
  }

  const label = (m: TeamMember) => `${pick(m.name)}, ${pick(m.role)}`;
  const grow = reduce ? { duration: 0 } : { duration: 0.75, ease: motionEase };

  return (
    <section id="team-people" className="ts" aria-labelledby="team-people-title">
      <div className="ts__wrap">
        <header className="ts__head">
          <h2 id="team-people-title" className="ts__title">
            {t('team.showTitle')}
          </h2>
          <p className="ts__sub">{t('team.showText')}</p>
        </header>

        {desktop ? (
          <div
            className="tw"
            role="group"
            aria-label={t('team.listLabel')}
            onKeyDown={onKeyDown}
            onPointerLeave={() => setPreview(null)}
          >
            {TEAM.map((m, index) => {
              const isShown = index === shown;
              return (
                <motion.div
                  key={m.id}
                  className={`tw__panel${isShown ? ' is-shown' : ''}${index === active ? ' is-locked' : ''}`}
                  initial={{ opacity: 0, y: reduce ? 0 : 28, flexGrow: 1 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  animate={{ flexGrow: isShown ? 3.6 : 1 }}
                  transition={{
                    ...grow,
                    opacity: { duration: reduce ? 0 : 0.7, delay: reduce ? 0 : index * 0.08 },
                    y: {
                      duration: reduce ? 0 : 0.7,
                      delay: reduce ? 0 : index * 0.08,
                      ease: motionEase,
                    },
                  }}
                  onPointerEnter={(e) => e.pointerType === 'mouse' && setPreview(index)}
                >
                  <div className="tw__media">
                    <TeamPortrait
                      member={m}
                      sizes={isShown ? '(min-width: 1024px) 48vw, 90vw' : '20vw'}
                      eager={index === 0}
                    />
                  </div>
                  <div className="tw__shade" aria-hidden="true" />
                  <span className="tw__idx" aria-hidden="true">
                    {pad(index + 1)}
                  </span>
                  <div className="tw__rail" aria-hidden="true">
                    <span>{pick(m.name)}</span>
                  </div>
                  <AnimatePresence initial={false}>
                    {isShown ? <Details key="d" member={m} index={index} reduce={reduce} /> : null}
                  </AnimatePresence>
                  <button
                    type="button"
                    ref={(el) => {
                      refs.current[index] = el;
                    }}
                    className="tw__hit"
                    aria-pressed={index === active}
                    aria-label={label(m)}
                    onClick={() => lock(index)}
                    onFocus={() => setPreview(null)}
                  />
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="tm" onKeyDown={onKeyDown}>
            <div className="tm__stage">
              <AnimatePresence initial={false}>
                <motion.div
                  key={TEAM[active].id}
                  className="tm__layer"
                  initial={{ opacity: 0, scale: reduce ? 1 : 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: reduce ? 0 : 0.6, ease: motionEase }}
                >
                  <TeamPortrait
                    member={TEAM[active]}
                    sizes="(max-width: 480px) 90vw, 24rem"
                    eager
                  />
                  <div className="tw__shade" aria-hidden="true" />
                </motion.div>
              </AnimatePresence>
              <AnimatePresence mode="wait" initial={false}>
                <Details
                  key={TEAM[active].id}
                  member={TEAM[active]}
                  index={active}
                  reduce={reduce}
                  large
                />
              </AnimatePresence>
            </div>
            <div className="tm__strip" role="group" aria-label={t('team.listLabel')}>
              {TEAM.map((m, index) => (
                <button
                  key={m.id}
                  type="button"
                  ref={(el) => {
                    refs.current[index] = el;
                  }}
                  className={`tm__thumb${index === active ? ' is-active' : ''}`}
                  aria-pressed={index === active}
                  aria-label={label(m)}
                  onClick={(e) => {
                    lock(index);
                    e.currentTarget.scrollIntoView({
                      inline: 'center',
                      block: 'nearest',
                      behavior: reduce ? 'auto' : 'smooth',
                    });
                  }}
                >
                  <TeamPortrait member={m} sizes="72px" />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
