import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { SplitText } from '../motion/SplitText';
import { TEAM } from '../../data/team';
import { motionEase } from '../../lib/motion';

export function TeamHero() {
  const { t } = useTranslation();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '16%']);
  const fade = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 20 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.8, delay, ease: motionEase },
        };

  return (
    <section ref={ref} className="th" aria-labelledby="team-hero-title">
      <motion.div className="th__bg" style={{ y: bgY }} aria-hidden="true">
        <img src="/images/places/pyramids-of-giza.jpg" alt="" loading="eager" decoding="async" />
      </motion.div>
      <div className="th__shade" aria-hidden="true" />
      <div className="team-wrap th__grid">
        <motion.p className="team-eyebrow" {...fade(0.1)}>
          <span className="team-eyebrow__dot" />
          YourTrip · {t('team.eyebrow')}
        </motion.p>
        <h1 id="team-hero-title" className="th__title">
          <SplitText delay={0.2}>{t('team.heroTitle')}</SplitText>
        </h1>
        <div className="th__row">
          <motion.p className="th__lead" {...fade(0.8)}>
            {t('team.heroText')}
          </motion.p>
          <motion.dl className="th__meta" {...fade(0.95)}>
            <div>
              <dd>{String(TEAM.length).padStart(2, '0')}</dd>
              <dt>{t('team.metaMembers')}</dt>
            </div>
          </motion.dl>
        </div>
      </div>
    </section>
  );
}
