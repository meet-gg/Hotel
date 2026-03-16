interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeClasses: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'w-[14px] h-[14px] border-2',
  md: 'w-[18px] h-[18px] border-2',
  lg: 'w-[30px] h-[30px] border-[2.5px]',
};

export function Spinner({ size = 'md', className = '' }: SpinnerProps) {
  return (
    <span
      className={`animate-spin rounded-full border-gold-400/[0.15] border-t-gold-300/70 ${sizeClasses[size]} ${className}`.trim()}
      aria-hidden="true"
    />
  );
}
