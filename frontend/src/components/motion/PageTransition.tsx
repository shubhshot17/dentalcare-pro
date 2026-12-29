import { motion, useReducedMotion } from 'motion/react';
import type { PropsWithChildren } from 'react';
import { pageTransitionVariants } from '../../animations/variants';

export function PageTransition({ children }: PropsWithChildren) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      className="page-transition"
      variants={pageTransitionVariants}
      initial={shouldReduceMotion ? false : 'initial'}
      animate="animate"
      exit={shouldReduceMotion ? undefined : 'exit'}
    >
      {children}
    </motion.div>
  );
}
