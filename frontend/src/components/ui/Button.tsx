import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'outline';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  icon?: ReactNode;
}

export function Button({
  variant = 'primary',
  icon,
  className = '',
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      className={`button ui-button button--${variant} ${className}`.trim()}
      type={type}
    >
      {children}
      {icon && <span className="ui-button-icon" aria-hidden="true">{icon}</span>}
    </button>
  );
}

type PresetButtonProps = Omit<ButtonProps, 'variant'>;

export function PrimaryButton(props: PresetButtonProps) {
  return <Button {...props} variant="primary" />;
}

export function SecondaryButton(props: PresetButtonProps) {
  return <Button {...props} variant="secondary" />;
}

export function OutlineButton(props: PresetButtonProps) {
  return <Button {...props} variant="outline" />;
}
