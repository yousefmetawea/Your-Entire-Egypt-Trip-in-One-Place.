import { useEffect } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';

/**
 * Soft colour clouds and a few crisp hand-drawn shapes behind the About column.
 * Two layers drift at different speeds as the pointer moves, so the page has
 * depth without anything jumping around. All of it is decoration only.
 */
export function PageDecor() {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 42, damping: 22 });
  const sy = useSpring(my, { stiffness: 42, damping: 22 });
  const farX = useTransform(sx, (value) => value * 16);
  const farY = useTransform(sy, (value) => value * 12);
  const nearX = useTransform(sx, (value) => value * -26);
  const nearY = useTransform(sy, (value) => value * -18);

  useEffect(() => {
    if (reduce) return;
    const onMove = (event: PointerEvent) => {
      mx.set((event.clientX / window.innerWidth - 0.5) * 2);
      my.set((event.clientY / window.innerHeight - 0.5) * 2);
    };
    window.addEventListener('pointermove', onMove);
    return () => window.removeEventListener('pointermove', onMove);
  }, [mx, my, reduce]);

  const float = (duration: number, distance = 12) =>
    reduce
      ? {}
      : {
          animate: { y: [0, -distance, 0], rotate: [-2, 2, -2] },
          transition: { duration, repeat: Infinity, ease: 'easeInOut' as const },
        };

  return (
    <div className="about-decor" aria-hidden="true">
      <motion.div className="about-decor__layer" style={reduce ? undefined : { x: farX, y: farY }}>
        <motion.span
          className="about-blob"
          style={{ left: '-9rem', top: '-6rem', width: '26rem', height: '26rem', background: 'var(--lichen)' }}
          animate={reduce ? undefined : { scale: [1, 1.08, 1], opacity: [0.32, 0.42, 0.32] }}
          transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.span
          className="about-blob"
          style={{ right: '-10rem', top: '10rem', width: '30rem', height: '30rem', background: 'var(--mustard)' }}
          animate={reduce ? undefined : { scale: [1.06, 1, 1.06], opacity: [0.3, 0.4, 0.3] }}
          transition={{ duration: 19, repeat: Infinity, ease: 'easeInOut' }}
        />
        <motion.span
          className="about-blob"
          style={{ left: '22%', bottom: '-14rem', width: '28rem', height: '28rem', background: 'var(--salmon)' }}
          animate={reduce ? undefined : { scale: [1, 1.1, 1], opacity: [0.22, 0.32, 0.22] }}
          transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
        />
      </motion.div>

      <motion.div className="about-decor__layer" style={reduce ? undefined : { x: nearX, y: nearY }}>
        <motion.svg
          className="about-shape"
          style={{ right: '4%', top: '4.5rem', width: '6.5rem' }}
          viewBox="0 0 100 100"
          fill="none"
          {...float(11, 10)}
        >
          <circle cx="50" cy="50" r="40" stroke="var(--pony)" strokeWidth="2.6" strokeDasharray="6 7" />
        </motion.svg>

        <motion.svg
          className="about-shape"
          style={{ left: '2%', top: '18rem', width: '5.5rem' }}
          viewBox="0 0 100 100"
          fill="none"
          {...float(14, 14)}
        >
          <path d="M12 78c14-40 34-56 62-58" stroke="var(--lapis)" strokeWidth="3" strokeLinecap="round" />
          <path d="M62 12c8 2 14 6 18 12-8 0-15 2-20 6" stroke="var(--lapis)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </motion.svg>

        <motion.svg
          className="about-shape"
          style={{ left: '6%', top: '34rem', width: '4.5rem' }}
          viewBox="0 0 100 100"
          fill="none"
          {...float(9, 8)}
        >
          <path d="M50 8c4 16 8 20 24 24-16 4-20 8-24 24-4-16-8-20-24-24 16-4 20-8 24-24Z" stroke="var(--tang)" strokeWidth="3" strokeLinejoin="round" />
        </motion.svg>

        <motion.svg
          className="about-shape"
          style={{ right: '3%', bottom: '16rem', width: '7rem' }}
          viewBox="0 0 100 100"
          fill="none"
          {...float(17, 12)}
        >
          <path d="M6 66c10-10 20-10 30 0s20 10 30 0 20-10 28 0" stroke="var(--lichen)" strokeWidth="3" strokeLinecap="round" />
          <path d="M6 84c10-10 20-10 30 0s20 10 30 0 20-10 28 0" stroke="var(--mint)" strokeWidth="2.4" strokeLinecap="round" opacity="0.8" />
        </motion.svg>

        <motion.svg
          className="about-shape"
          style={{ right: '12%', bottom: '2rem', width: '4rem' }}
          viewBox="0 0 100 100"
          fill="none"
          {...float(12, 9)}
        >
          <path d="M14 82 50 16l36 66Z" stroke="var(--bengal)" strokeWidth="3" strokeLinejoin="round" />
        </motion.svg>
      </motion.div>
    </div>
  );
}
