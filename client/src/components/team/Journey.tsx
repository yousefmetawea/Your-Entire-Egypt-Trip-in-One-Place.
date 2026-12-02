import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { JOURNEY } from '../../data/team';
import { motionEase } from '../../lib/motion';

export function Journey() {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 75%', 'end 60%'] });
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });
  const scaleY = useTransform(reduce ? scrollYProgress : smooth, [0, 1], reduce ? [1, 1] : [0, 1]);
  return (
    <section className="tj" aria-labelledby="team-journey-title">
      <div className="team-wrap">
        <header className="tj__head">
          <p className="team-eyebrow">
            <span className="team-eyebrow__dot" />
            {t('team.journeyEyebrow')}
          </p>
          <h2 id="team-journey-title" className="tj__title">
            {t('team.journeyTitle')}
          </h2>
          <p className="tj__text">{t('team.journeyText')}</p>
        </header>
        <ol ref={ref} className="tj__list">
          <motion.span className="tj__line" style={{ scaleY }} aria-hidden="true" />
          {JOURNEY.map((step, index) => (
            <motion.li
              key={step.id}
              className="tj__step"
              initial={reduce ? false : { opacity: 0, y: 36 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.8, ease: motionEase }}
            >
              <span className="tj__dot" aria-hidden="true" />
              <span className="tj__idx">{String(index + 1).padStart(2, '0')}</span>
              <span className="tj__name">{t(`team.journey.${step.id}`)}</span>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
