import type { InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export function Input({ label, error, hint, className = '', id, ...props }: InputProps) {
  const classes = [
    'w-full text-sand-50 transition duration-200 py-2.5 px-4 rounded-[10px] border border-white/[0.08] bg-white/[0.03] text-[0.9rem] placeholder:text-sand-400/60 focus:outline-none focus:border-gold-300/40 focus:bg-white/[0.05] focus:ring-[3px] focus:ring-gold-400/[0.08]',
    error ? 'border-red-400/40 ring-[3px] ring-red-500/[0.08]' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');
  const inputId = id ?? props.name;

  return (
    <label className="grid gap-1.5" htmlFor={inputId}>
      {label ? <span className="text-sm text-sand-200 font-medium">{label}</span> : null}
      <input id={inputId} className={classes} {...props} />
      {error ? <span className="text-sm text-red-300">{error}</span> : null}
      {!error && hint ? <span className="text-sm text-sand-400">{hint}</span> : null}
    </label>
  );
}
