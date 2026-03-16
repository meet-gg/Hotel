import type { PropsWithChildren } from 'react';

type BadgeVariant = 'gold' | 'success' | 'error' | 'neutral';

interface BadgeProps extends PropsWithChildren {
  variant?: BadgeVariant;
}

const variantClasses: Record<BadgeVariant, string> = {
  gold: 'text-gold-300 bg-gold-400/[0.08] border border-gold-400/[0.12]',
  success: 'text-emerald-300 bg-emerald-500/[0.08] border border-emerald-500/[0.12]',
  error: 'text-red-300 bg-red-500/[0.08] border border-red-500/[0.12]',
  neutral: 'text-sand-300 bg-white/[0.03] border border-white/[0.05]',
};

export function Badge({ variant = 'neutral', children }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-[0.65rem] py-1 rounded-[6px] text-[0.65rem] font-semibold tracking-[0.06em] uppercase ${variantClasses[variant]}`}
    >
      {children}
    </span>
  );
}
