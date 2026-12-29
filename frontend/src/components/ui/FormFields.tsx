import { useId, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from 'react';

interface FormControlProps {
  label: string;
  hint?: string;
  error?: string;
}

export interface FormInputProps extends InputHTMLAttributes<HTMLInputElement>, FormControlProps {}

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement>, FormControlProps {}

interface FormControlFrameProps extends FormControlProps {
  id: string;
  children: ReactNode;
}

function FormControlFrame({ id, label, hint, error, children }: FormControlFrameProps) {
  return (
    <div className={`ui-form-control${error ? ' has-error' : ''}`}>
      <label className="ui-form-label" htmlFor={id}>{label}</label>
      {children}
      {hint && <span className="ui-form-hint" id={`${id}-hint`}>{hint}</span>}
      {error && <span className="ui-form-error" id={`${id}-error`}>{error}</span>}
    </div>
  );
}

export function FormInput({
  label,
  hint,
  error,
  id,
  className = '',
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  ...props
}: FormInputProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const describedBy = [ariaDescribedBy, hint && `${fieldId}-hint`, error && `${fieldId}-error`]
    .filter(Boolean)
    .join(' ') || undefined;

  return (
    <FormControlFrame id={fieldId} label={label} hint={hint} error={error}>
      <input
        {...props}
        id={fieldId}
        className={`ui-form-input ${className}`.trim()}
        aria-invalid={error ? true : ariaInvalid}
        aria-describedby={describedBy}
      />
    </FormControlFrame>
  );
}

export function Textarea({
  label,
  hint,
  error,
  id,
  className = '',
  rows = 4,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  ...props
}: TextareaProps) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const describedBy = [ariaDescribedBy, hint && `${fieldId}-hint`, error && `${fieldId}-error`]
    .filter(Boolean)
    .join(' ') || undefined;

  return (
    <FormControlFrame id={fieldId} label={label} hint={hint} error={error}>
      <textarea
        {...props}
        id={fieldId}
        rows={rows}
        className={`ui-form-input ui-form-textarea ${className}`.trim()}
        aria-invalid={error ? true : ariaInvalid}
        aria-describedby={describedBy}
      />
    </FormControlFrame>
  );
}
