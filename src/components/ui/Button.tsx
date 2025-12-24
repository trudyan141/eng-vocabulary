'use client';

import { ButtonHTMLAttributes, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: ReactNode;
}

const variantClasses = {
  primary: `
    bg-gradient-to-r from-violet-600 to-fuchsia-600
    hover:from-violet-500 hover:to-fuchsia-500
    text-white
    shadow-lg shadow-violet-500/25
    hover:shadow-xl hover:shadow-violet-500/30
    hover:scale-[1.02] active:scale-[0.98]
  `,
  secondary: `
    bg-gray-800/80 backdrop-blur-sm
    hover:bg-gray-700/80
    text-gray-200
    border border-gray-700/50
    hover:border-violet-500/30
    hover:scale-[1.02] active:scale-[0.98]
  `,
  ghost: `
    bg-transparent
    hover:bg-gray-800/50
    text-gray-300
    hover:text-white
    hover:scale-[1.02] active:scale-[0.98]
  `,
  danger: `
    bg-gradient-to-r from-red-600 to-rose-600
    hover:from-red-500 hover:to-rose-500
    text-white
    shadow-lg shadow-red-500/25
    hover:scale-[1.02] active:scale-[0.98]
  `,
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
      disabled={disabled || loading}
      className={`
        inline-flex items-center justify-center gap-2
        font-medium
        rounded-xl
        transition-all duration-300
        focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-offset-2 focus:ring-offset-gray-900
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
