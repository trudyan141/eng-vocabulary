'use client';

import { ButtonHTMLAttributes, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'warning' | 'success';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: ReactNode;
}

const variantClasses = {
  success:'border-2 border-b-4',
  warning:'border-2 border-b-4',
  primary: 'bg-blue-700 hover:bg-blue-800 text-on-accent border-2 border-[var(--cta-base)] border-b-4 shadow-sm active:translate-y-px',
  secondary: 'bg-surface hover:bg-panel text-accent border border-line-strong',
  ghost: 'bg-transparent text-secondary border-0',
  danger: 'bg-surface hover:bg-panel text-danger border-2 border-danger/40 border-b-4',
};

const sizeClasses = {
  sm: 'px-4 py-2 text-sm',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-6 py-3 text-base',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      data-intent={variant}
      disabled={disabled || loading}
      className={`
        inline-flex items-center justify-center gap-2
        font-bold min-h-11
        rounded-xl
        transition-colors duration-150
        focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-4
        disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100
        ${variantClasses[variant]}
        ${sizeClasses[size]}
        ${className}
      `}
      {...props}
    >
      {loading ? (
        <Loader2 size={18} className="animate-spin" />
      ) : icon ? (
        icon
      ) : null}
      {children}
    </button>
  );
}
