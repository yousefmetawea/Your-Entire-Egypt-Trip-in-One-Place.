import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import type { MotionValue } from 'framer-motion';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { PROJECT_SHOTS } from '../../data/team';
import type { ProjectShot } from '../../data/team';
import { Reveal } from '../motion/Reveal';

function Shot({ shot, index, progress }: { shot: ProjectShot; index: number; progress: MotionValue<number> }) {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const depth = [40, -30, 60, -20][index] ?? 0;
  const y = useTransform(progress, [0, 1], [reduce ? 0 : depth, reduce ? 0 : -depth]);
  return (
    <motion.figure className={`bc__shot bc__shot--${index + 1}`} style={{ y }}>
      <div className="bc__frame">
        <img
          src={shot.src}
          srcSet={shot.srcSet}
          sizes="(min-width: 1024px) 40vw, 92vw"
          alt={t(`team.shot.${shot.id}`) + ' – ' + t('team.shotCaption')}
          loading="lazy"
          decoding="async"
        />
      </div>
      <figcaption>
        <span className="bc__idx">{String(index + 1).padStart(2, '0')}</span>
        {t(`team.shot.${shot.id}`)}
      </figcaption>
    </motion.figure>
  );
}

export function BeyondCode() {
  const { t } = useTranslation();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  return (
    <section ref={ref} className="bc" aria-labelledby="team-beyond-title">
      <div className="team-wrap">
        <div className="bc__head">
          <Reveal>
            <p className="team-eyebrow team-eyebrow--dark">
              <span className="team-eyebrow__dot" />
              {t('team.beyondEyebrow')}
            </p>
            <h2 id="team-beyond-title" className="bc__title">
              {t('team.beyondTitle')}
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="bc__text">{t('team.beyondText')}</p>
          </Reveal>
        </div>
        <div className="bc__grid">
          {PROJECT_SHOTS.map((shot, index) => (
            <Shot key={shot.id} shot={shot} index={index} progress={scrollYProgress} />
          ))}
        </div>
      </div>
    </section>
  );
}
