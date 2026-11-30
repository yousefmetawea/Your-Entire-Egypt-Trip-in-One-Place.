import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '../../lib/cn';

interface DoodleProps {
  className?: string;
}

/** A slightly shaky underline that draws itself in. */
export function Scribble({ className, delay = 0 }: DoodleProps & { delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <svg
      viewBox="0 0 180 14"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={cn('about-stroke h-2.5 w-full', className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
    >
      <motion.path
        d="M3 9.5C31 3.4 62 11.2 92 6.4c22-3.5 44 3.8 85-1.2"
        initial={reduce ? false : { pathLength: 0 }}
        whileInView={reduce ? undefined : { pathLength: 1 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: 0.85, delay, ease: 'easeOut' }}
      />
      <motion.path
        d="M8 12.4c38-4.6 74 2.6 108-1.6"
        opacity={0.45}
        initial={reduce ? false : { pathLength: 0 }}
        whileInView={reduce ? undefined : { pathLength: 1 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: 0.85, delay: delay + 0.12, ease: 'easeOut' }}
      />
    </svg>
  );
}

/** A small four-point star, used as a sticker. */
export function StarBurst({ className }: DoodleProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      aria-hidden="true"
      className={cn('about-stroke', className)}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
    >
      <path d="M20 4c2 8 4 10 12 12-8 2-10 4-12 12-2-8-4-10-12-12 8-2 10-4 12-12Z" />
    </svg>
  );
}

/* ------------------------------------------------------------------ icons */

export function PenIcon({ className }: DoodleProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 20l3-8 9-9 5 5-9 9-8 3Z" />
      <path d="M14 5l5 5" />
    </svg>
  );
}

export function MarkerIcon({ className }: DoodleProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 21h12" />
      <path d="M9 17l-2-3 8-9 4 4-9 8-3 0Z" />
      <path d="M13 7l4 4" />
    </svg>
  );
}

export function EraserIcon({ className }: DoodleProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 20h13" />
      <path d="M4 15l6-6 7 7-5 5H7l-3-3Z" />
      <path d="M10 9l4-4 7 7-4 4" />
    </svg>
  );
}

export function TrashIcon({ className }: DoodleProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />
      <path d="M10 11v6M14 11v6" />
    </svg>
  );
}

export function CheckIcon({ className }: DoodleProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 13l5 5L20 6" />
    </svg>
  );
}

export function ArrowOutIcon({ className }: DoodleProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 17 17 7M9 7h8v8" />
    </svg>
  );
}
