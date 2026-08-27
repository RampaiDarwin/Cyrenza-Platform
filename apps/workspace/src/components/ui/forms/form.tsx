import React from 'react';
import { Input } from '../primitives/input';
import { cn } from '@/lib/utils';

interface FormFieldProps {
  label: string;
  error?: string;
  touched?: boolean;
  required?: boolean;
  description?: string;
  children: React.ReactElement<{ className?: string }>;
  className?: string;
}

export const FormField: React.FC<FormFieldProps> = ({
  label,
  error,
  touched,
  required,
  description,
  children,
  className,
}) => {
  const hasError = touched && error;

  return (
    <div className={cn('space-y-1', className)}>
      <label className="block text-sm font-normal text-foreground">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      {description && (
        <p className="text-xs text-muted-foreground">{description}</p>
      )}
      {React.cloneElement(children, {
        className: cn(
          children.props.className,
          hasError && 'border-red-500'
        ),
      })}
      {hasError && (
        <p className="text-xs text-red-600">{error}</p>
      )}
    </div>
  );
};

interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  touched?: boolean;
  description?: string;
  containerClassName?: string;
}

export const FormInput: React.FC<FormInputProps> = ({
  label,
  error,
  touched,
  description,
  required,
  containerClassName,
  className,
  ...props
}) => {
  return (
    <FormField
      label={label}
      error={error}
      touched={touched}
      required={required}
      description={description}
      className={containerClassName}
    >
      <Input className={className} {...props} />
    </FormField>
  );
};

interface FormSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  error?: string;
  touched?: boolean;
  description?: string;
  containerClassName?: string;
  options: Array<{ value: string; label: string }>;
}

export const FormSelect: React.FC<FormSelectProps> = ({
  label,
  error,
  touched,
  description,
  required,
  containerClassName,
  className,
  options,
  ...props
}) => {
  const hasError = touched && error;

  return (
    <FormField
      label={label}
      error={error}
      touched={touched}
      required={required}
      description={description}
      className={containerClassName}
    >
      <select
        className={cn(
          'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background disabled:cursor-not-allowed disabled:opacity-50',
          hasError && 'border-red-500',
          className
        )}
        {...props}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </FormField>
  );
};

interface FormTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
  touched?: boolean;
  description?: string;
  containerClassName?: string;
}

export const FormTextarea: React.FC<FormTextareaProps> = ({
  label,
  error,
  touched,
  description,
  required,
  containerClassName,
  className,
  ...props
}) => {
  const hasError = touched && error;

  return (
    <FormField
      label={label}
      error={error}
      touched={touched}
      required={required}
      description={description}
      className={containerClassName}
    >
      <textarea
        className={cn(
          'flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
          hasError && 'border-red-500 focus-visible:ring-red-500',
          className
        )}
        {...props}
      />
    </FormField>
  );
};

interface PasswordStrengthIndicatorProps {
  password: string;
  score?: number;
  requirements?: {
    length: boolean;
    uppercase: boolean;
    lowercase: boolean;
    numbers: boolean;
    symbols: boolean;
  };
}

export const PasswordStrengthIndicator: React.FC<PasswordStrengthIndicatorProps> = ({
  password,
  score = 0,
  requirements = {
    length: false,
    uppercase: false,
    lowercase: false,
    numbers: false,
    symbols: false,
  },
}) => {
  if (!password) return null;

  const getStrengthColor = (score: number) => {
    if (score < 40) return 'bg-red-500';
    if (score < 60) return 'bg-yellow-500';
    if (score < 80) return 'bg-teal-500';
    return 'bg-green-500';
  };

  const getStrengthText = (score: number) => {
    if (score < 40) return 'Weak';
    if (score < 60) return 'Fair';
    if (score < 80) return 'Good';
    return 'Strong';
  };

  return (
    <div className="mt-2 space-y-2">
      <div className="flex items-center gap-2">
        <div className="flex-1 bg-muted rounded-full h-2">
          <div
            className={cn('h-2 rounded-full transition-all duration-300', getStrengthColor(score))}
            style={{ width: `${score}%` }}
          />
        </div>
        <span className="text-xs text-muted-foreground min-w-[40px]">
          {getStrengthText(score)}
        </span>
      </div>
      <div className="grid grid-cols-2 gap-1 text-xs">
        <div className={cn('flex items-center gap-1', requirements.length ? 'text-green-600' : 'text-muted-foreground')}>
          <span className="w-1 h-1 rounded-full bg-current" />
          8+ characters
        </div>
        <div className={cn('flex items-center gap-1', requirements.uppercase ? 'text-green-600' : 'text-muted-foreground')}>
          <span className="w-1 h-1 rounded-full bg-current" />
          Uppercase
        </div>
        <div className={cn('flex items-center gap-1', requirements.lowercase ? 'text-green-600' : 'text-muted-foreground')}>
          <span className="w-1 h-1 rounded-full bg-current" />
          Lowercase
        </div>
        <div className={cn('flex items-center gap-1', requirements.numbers ? 'text-green-600' : 'text-muted-foreground')}>
          <span className="w-1 h-1 rounded-full bg-current" />
          Numbers
        </div>
        <div className={cn('flex items-center gap-1', requirements.symbols ? 'text-green-600' : 'text-muted-foreground')}>
          <span className="w-1 h-1 rounded-full bg-current" />
          Symbols
        </div>
      </div>
    </div>
  );
};
