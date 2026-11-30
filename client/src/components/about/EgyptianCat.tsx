import { useEffect, useRef } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { cn } from '../../lib/cn';

interface CatProps {
  className?: string;
  /** Widen the eyes and stretch when the page is being explored. */
  excited?: boolean;
}

/**
 * An Egyptian cat, drawn by hand: sand fur, terracotta ear lining, a cyan collar
 * with a tiny scarab tag. It breathes, swishes its tail, blinks, watches the
 * cursor, and stretches when something on the page is hovered.
 */
export function EgyptianCat({ className, excited = false }: CatProps) {
  const reduce = useReducedMotion();
  const wrap = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const px = useSpring(mx, { stiffness: 160, damping: 18 });
  const py = useSpring(my, { stiffness: 160, damping: 18 });

  useEffect(() => {
    if (reduce) return;
    const onMove = (event: PointerEvent) => {
      const box = wrap.current?.getBoundingClientRect();
      if (!box) return;
      const cx = box.left + box.width / 2;
      const cy = box.top + box.height / 3;
      const dx = (event.clientX - cx) / Math.max(260, window.innerWidth / 2);
      const dy = (event.clientY - cy) / Math.max(260, window.innerHeight / 2);
      mx.set(Math.max(-1, Math.min(1, dx)) * 3.4);
      my.set(Math.max(-1, Math.min(1, dy)) * 2.6);
    };
    window.addEventListener('pointermove', onMove);
    return () => window.removeEventListener('pointermove', onMove);
  }, [mx, my, reduce]);

  return (
    <motion.div
      ref={wrap}
      data-cat="true"
      className={cn('relative select-none', className)}
      animate={reduce ? undefined : { y: [0, -2, 0] }}
      transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
      whileHover={reduce ? undefined : { scale: 1.04 }}
    >
      <motion.svg
        viewBox="0 0 150 160"
        role="img"
        aria-label="A hand-drawn Egyptian cat"
        className="h-full w-full overflow-visible"
        animate={
          reduce
            ? undefined
            : excited
              ? { scaleX: [1, 1.07, 0.98, 1], scaleY: [1, 0.94, 1.02, 1] }
              : { scaleY: [1, 1.012, 1] }
        }
        transition={{ duration: excited ? 0.7 : 4.2, repeat: excited ? 0 : Infinity, ease: 'easeInOut' }}
        style={{ transformOrigin: '50% 92%' }}
      >
        {/* ground shadow */}
        <ellipse cx="76" cy="152" rx="34" ry="5" fill="var(--ink)" opacity="0.12" />

        {/* tail, swishing */}
        <motion.path
          d="M112 138c16 2 26-8 26-22 0-8-5-13-11-13-5 0-8 3-8 7 0 5 6 6 6 11"
          fill="none"
          stroke="var(--cat-fur)"
          strokeWidth="9"
          strokeLinecap="round"
          animate={reduce ? undefined : { rotate: [-5, 7, -5] }}
          transition={{ duration: excited ? 1.1 : 3.2, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '112px 138px' }}
        />
        <path
          d="M112 138c16 2 26-8 26-22 0-8-5-13-11-13-5 0-8 3-8 7 0 5 6 6 6 11"
          fill="none"
          stroke="var(--ink)"
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.55"
        />

        {/* body */}
        <motion.path
          d="M52 148c-9-2-14-10-14-24 0-20 8-38 22-44 8-3 16-2 22 2 10 6 16 22 16 40 0 16-5 24-14 26Z"
          fill="var(--cat-fur)"
          stroke="var(--ink)"
          strokeWidth="2.8"
          strokeLinejoin="round"
          animate={reduce ? undefined : { scaleY: [1, 1.015, 1] }}
          transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '76px 148px' }}
        />
        {/* front legs */}
        <motion.g
          animate={reduce ? undefined : excited ? { scaleY: [1, 1.16, 1], y: [0, -3, 0] } : { scaleY: [1, 1.02, 1] }}
          transition={{ duration: excited ? 0.6 : 3.6, repeat: excited ? 0 : Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '70px 148px' }}
        >
          <path d="M60 120v24M78 120v24" stroke="var(--cat-fur)" strokeWidth="11" strokeLinecap="round" />
          <path d="M60 120v24M78 120v24" stroke="var(--ink)" strokeWidth="2.2" strokeLinecap="round" opacity="0.5" />
          <path d="M55 146h10M74 146h10" stroke="var(--ink)" strokeWidth="2.2" strokeLinecap="round" opacity="0.5" />
        </motion.g>

        {/* collar with a scarab tag */}
        <path d="M52 92c8 6 34 6 42-2" stroke="var(--cat-collar)" strokeWidth="6" strokeLinecap="round" fill="none" />
        <circle cx="73" cy="99" r="5" fill="var(--gold)" stroke="var(--ink)" strokeWidth="1.8" />
        <path d="M73 96v6" stroke="var(--ink)" strokeWidth="1.2" />

        {/* head */}
        <motion.g
          animate={reduce ? undefined : { rotate: [-1.2, 1.2, -1.2] }}
          transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '74px 60px' }}
        >
          {/* ears */}
          <motion.path
            d="M50 42l-4-20 20 10Z"
            fill="var(--cat-fur)"
            stroke="var(--ink)"
            strokeWidth="2.6"
            strokeLinejoin="round"
            animate={reduce ? undefined : { rotate: excited ? [-10, -18, -10] : [-2, 3, -2] }}
            transition={{ duration: excited ? 0.5 : 4, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '50px 42px' }}
          />
          <motion.path
            d="M98 42l4-20-20 10Z"
            fill="var(--cat-fur)"
            stroke="var(--ink)"
            strokeWidth="2.6"
            strokeLinejoin="round"
            animate={reduce ? undefined : { rotate: excited ? [10, 18, 10] : [2, -3, 2] }}
            transition={{ duration: excited ? 0.5 : 4, repeat: Infinity, ease: 'easeInOut', delay: 0.2 }}
            style={{ transformOrigin: '98px 42px' }}
          />
          <path d="M50 40l-2-12 12 6Z" fill="var(--terra)" opacity="0.85" />
          <path d="M98 40l2-12-12 6Z" fill="var(--terra)" opacity="0.85" />

          {/* face */}
          <path
            d="M44 62c0-16 13-26 30-26s30 10 30 26-13 28-30 28-30-12-30-28Z"
            fill="var(--cat-fur)"
            stroke="var(--ink)"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />

          {/* eyes */}
          <motion.g style={{ x: px, y: py }}>
            <motion.g
              animate={reduce ? undefined : { scaleY: [1, 1, 0.1, 1] }}
              transition={{ duration: 5.2, repeat: Infinity, times: [0, 0.88, 0.92, 1] }}
              style={{ transformOrigin: '60px 62px' }}
            >
              <ellipse cx="60" cy="62" rx="7" ry={excited ? 8.5 : 7} fill="var(--paper)" stroke="var(--ink)" strokeWidth="2" />
              <ellipse cx="60" cy="62" rx="3" ry="5.6" fill="var(--cat-eye)" />
            </motion.g>
            <motion.g
              animate={reduce ? undefined : { scaleY: [1, 1, 0.1, 1] }}
              transition={{ duration: 5.2, repeat: Infinity, times: [0, 0.88, 0.92, 1] }}
              style={{ transformOrigin: '90px 62px' }}
            >
              <ellipse cx="90" cy="62" rx="7" ry={excited ? 8.5 : 7} fill="var(--paper)" stroke="var(--ink)" strokeWidth="2" />
              <ellipse cx="90" cy="62" rx="3" ry="5.6" fill="var(--cat-eye)" />
            </motion.g>
          </motion.g>

          {/* nose and mouth */}
          <path d="M75 74l-4 4h8Z" fill="var(--terra)" stroke="var(--ink)" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M75 78c0 4-5 5-7 2M75 78c0 4 5 5 7 2" fill="none" stroke="var(--ink)" strokeWidth="1.8" strokeLinecap="round" />

          {/* whiskers */}
          <g stroke="var(--ink)" strokeWidth="1.6" strokeLinecap="round" opacity="0.65">
            <path d="M48 70l-14-3M48 76l-15 3M104 70l14-3M104 76l15 3" />
          </g>
        </motion.g>

        {/* purr marks, only when excited */}
        <motion.g
          stroke="var(--cat-collar)"
          strokeWidth="2.4"
          strokeLinecap="round"
          fill="none"
          animate={reduce ? undefined : { opacity: excited ? [0, 1, 0] : 0 }}
          transition={{ duration: 1.2, repeat: excited ? Infinity : 0 }}
        >
          <path d="M118 44c5-3 7-7 7-12M126 52c6-2 9-6 10-11" />
        </motion.g>
      </motion.svg>
    </motion.div>
  );
}
