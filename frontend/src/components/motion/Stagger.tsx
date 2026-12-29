import { motion, useReducedMotion, type HTMLMotionProps } from 'motion/react';
import { slideUpVariants, staggerVariants } from '../../animations/variants';

type StaggerGroupProps = Omit<
  HTMLMotionProps<'div'>,
  'animate' | 'initial' | 'variants' | 'whileInView' | 'viewport'
> & {
  amount?: number;
  once?: boolean;
};

export function StaggerGroup({
  amount = 0.2,
  once = true,
  ...props
}: StaggerGroupProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      {...props}
      variants={staggerVariants}
      initial={shouldReduceMotion ? 'visible' : 'hidden'}
      whileInView="visible"
      viewport={{ once, amount }}
    />
  );
}

export function StaggerItem(props: HTMLMotionProps<'div'>) {
  return <motion.div {...props} variants={slideUpVariants} />;
}
