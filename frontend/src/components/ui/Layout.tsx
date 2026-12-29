import type { HTMLAttributes, ReactNode } from 'react';

export interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  size?: 'narrow' | 'default' | 'wide';
}

export function Container({
  size = 'default',
  className = '',
  ...props
}: ContainerProps) {
  return <div {...props} className={`container ui-container ui-container--${size} ${className}`.trim()} />;
}

export type HeadingLevel = 'h1' | 'h2' | 'h3';

export interface SectionHeadingProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  eyebrow?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  level?: HeadingLevel;
  align?: 'left' | 'center';
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  level = 'h2',
  align = 'left',
  className = '',
  ...props
}: SectionHeadingProps) {
  const Heading = level;

  return (
    <div {...props} className={`ui-section-heading ui-section-heading--${align} ${className}`.trim()}>
      <div>
        {eyebrow && <p className="eyebrow ui-section-eyebrow">{eyebrow}</p>}
        <Heading className="ui-section-title">{title}</Heading>
      </div>
      {description && <p className="ui-section-description">{description}</p>}
    </div>
  );
}
