import type { Transition, Variants } from 'motion/react';

export const gentleTransition = {
  duration: 0.48,
  ease: [0.22, 1, 0.36, 1],
} satisfies Transition;

export const fadeVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: gentleTransition },
};

export const slideUpVariants: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: gentleTransition },
};

export const scaleVariants: Variants = {
  hidden: { opacity: 0, scale: 0.97 },
  visible: { opacity: 1, scale: 1, transition: gentleTransition },
};

export const staggerVariants: Variants = {
  hidden: {},
  visible: {
    transition: {
      delayChildren: 0.06,
      staggerChildren: 0.11,
    },
  },
};

export const pageTransitionVariants: Variants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { ...gentleTransition, duration: 0.34 } },
  exit: { opacity: 0, y: -5, transition: { duration: 0.2, ease: 'easeInOut' } },
};
