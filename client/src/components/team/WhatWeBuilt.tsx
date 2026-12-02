import { motion, useReducedMotion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { DISCIPLINES } from '../../data/team';
import { motionEase } from '../../lib/motion';

export function WhatWeBuilt() {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  return (
    <section className="wb" aria-labelledby="team-built-title">
      <div className="team-wrap">
        <header className="wb__head">
          <p className="team-eyebrow team-eyebrow--dark">
            <span className="team-eyebrow__dot" />
            {t('team.builtEyebrow')}
          </p>
          <h2 id="team-built-title" className="wb__title">
            {t('team.builtTitle')}
          </h2>
        </header>
        <ol className="wb__list">
          {DISCIPLINES.map((id, index) => (
            <motion.li
              key={id}
              className="wb__row"
              initial={reduce ? false : { opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.6 }}
              transition={{ duration: 0.7, ease: motionEase, delay: (index % 2) * 0.05 }}
            >
              <span className="wb__num">{String(index + 1).padStart(2, '0')}</span>
              <span className="wb__name">{t(`team.disciplines.${id}`)}</span>
              <span className="wb__arrow" aria-hidden="true" />
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
