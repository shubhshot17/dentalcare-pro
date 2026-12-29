import { motion, useReducedMotion, type HTMLMotionProps } from 'motion/react';
import { gentleTransition } from '../../animations/variants';

type HoverSurfaceProps = Omit<HTMLMotionProps<'div'>, 'whileHover' | 'whileTap'>;

export function HoverSurface(props: HoverSurfaceProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      {...props}
      whileHover={shouldReduceMotion ? undefined : { y: -4, scale: 1.01 }}
      whileTap={shouldReduceMotion ? undefined : { scale: 0.995 }}
      transition={gentleTransition}
    />
  );
}
