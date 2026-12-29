import { motion, useReducedMotion, type HTMLMotionProps } from 'motion/react';
import { fadeVariants, scaleVariants, slideUpVariants } from '../../animations/variants';

type RevealAnimation = 'fade' | 'slide-up' | 'scale';

type RevealProps = Omit<
  HTMLMotionProps<'div'>,
  'animate' | 'initial' | 'variants' | 'whileInView' | 'viewport'
> & {
  animation?: RevealAnimation;
  amount?: number;
  once?: boolean;
};

const revealVariants = {
  fade: fadeVariants,
  'slide-up': slideUpVariants,
  scale: scaleVariants,
};

export function Reveal({
  animation = 'slide-up',
  amount = 0.2,
  once = true,
  ...props
}: RevealProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      {...props}
      variants={revealVariants[animation]}
      initial={shouldReduceMotion ? 'visible' : 'hidden'}
      whileInView="visible"
      viewport={{ once, amount }}
    />
  );
}
