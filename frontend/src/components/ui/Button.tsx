import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Spinner } from './Spinner';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  className?: string;
  children: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'text-obsidian bg-gradient-to-br from-gold-200 to-gold-400 shadow-[0_2px_12px_rgba(196,154,85,0.15)] hover:shadow-[0_4px_20px_rgba(196,154,85,0.25)]',
  secondary:
    'text-gold-200 border border-gold-400/20 bg-gold-400/[0.06] hover:bg-gold-400/[0.12] hover:border-gold-400/30',
  ghost: 'text-sand-300 bg-transparent hover:text-sand-50 hover:bg-white/[0.04]',
  danger: 'text-red-300 border border-red-500/20 bg-red-500/[0.06] hover:bg-red-500/[0.12]',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'px-4 py-2 text-[0.8rem]',
  md: 'px-5 py-2.5',
  lg: 'px-7 py-3.5 text-[0.95rem]',
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  children,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;
  const classes = [
    'inline-flex cursor-pointer items-center justify-center gap-2 font-medium transition-all duration-200 rounded-[10px] text-sm',
    isDisabled ? 'cursor-not-allowed opacity-50' : 'hover:-translate-y-px active:translate-y-0',
    variantClasses[variant],
    sizeClasses[size],
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button className={classes} disabled={isDisabled} {...props}>
      {loading ? (
        <>
          <Spinner size="sm" />
          <span>{children}</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}
