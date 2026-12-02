import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Reveal } from '../motion/Reveal';

export function TeamFinale() {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['-10%', '6%']);
  return (
    <section ref={ref} className="tf" aria-labelledby="team-final-title">
      <motion.div className="tf__bg" style={{ y }} aria-hidden="true">
        <img src="/images/hero/karnak.jpg" alt="" loading="lazy" decoding="async" />
      </motion.div>
      <div className="tf__shade" aria-hidden="true" />
      <div className="team-wrap tf__inner">
        <Reveal>
          <h2 id="team-final-title" className="tf__title">
            {t('team.finalTitle')}
          </h2>
        </Reveal>
        <Reveal delay={0.1}>
          <p className="tf__text">{t('team.finalText')}</p>
        </Reveal>
        <Reveal delay={0.2}>
          <Link to="/discover" className="tf__cta">
            <span>{t('team.finalCta')}</span>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="tf__arrow">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
