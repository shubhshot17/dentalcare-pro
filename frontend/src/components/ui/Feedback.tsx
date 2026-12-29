import type { HTMLAttributes, ReactNode } from 'react';

export type BadgeVariant = 'neutral' | 'teal' | 'success' | 'warning';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  icon?: ReactNode;
}

export function Badge({
  variant = 'neutral',
  icon,
  className = '',
  children,
  ...props
}: BadgeProps) {
  return (
    <span {...props} className={`ui-badge ui-badge--${variant} ${className}`.trim()}>
      {icon && <span className="ui-badge-icon" aria-hidden="true">{icon}</span>}
      {children}
    </span>
  );
}

export interface LoadingSpinnerProps {
  label?: string;
  size?: 'small' | 'medium' | 'large';
}

export function LoadingSpinner({ label, size = 'medium' }: LoadingSpinnerProps) {
  return (
    <div className="ui-spinner-wrap" role="status" aria-live="polite" aria-label={label ?? 'Loading'}>
      <span className={`ui-spinner ui-spinner--${size}`} aria-hidden="true" />
      {label && <span className="ui-spinner-label">{label}</span>}
    </div>
  );
}

export interface PageLoaderProps extends HTMLAttributes<HTMLDivElement> {
  label?: string;
}

export function PageLoader({
  label = 'Loading page',
  className = '',
  ...props
}: PageLoaderProps) {
  return (
    <div {...props} className={`ui-page-loader ${className}`.trim()} aria-busy="true">
      <LoadingSpinner label={label} />
    </div>
  );
}
