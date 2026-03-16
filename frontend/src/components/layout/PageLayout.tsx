import type { PropsWithChildren } from 'react';
import { Navbar } from './Navbar';

interface PageLayoutProps extends PropsWithChildren {
  wide?: boolean;
  className?: string;
}

export function PageLayout({ children, wide = false, className = '' }: PageLayoutProps) {
  const containerClasses = [
    'relative z-10 mx-auto pt-12 pb-24 w-[calc(100%-1.5rem)] md:w-[calc(100%-3rem)]',
    wide ? 'max-w-[1200px]' : 'max-w-[1080px]',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="relative min-h-screen">
      <div className="pointer-events-none fixed z-0 h-96 w-96 rounded-full bg-gold-400/10 opacity-40 blur-3xl" style={{ left: '-8rem', top: '-10rem' }} />
      <div className="pointer-events-none fixed z-0 h-72 w-72 rounded-full bg-gold-500/5 opacity-40 blur-3xl" style={{ bottom: '10%', right: '-6rem' }} />
      <Navbar />
      <main className={containerClasses}>{children}</main>
    </div>
  );
}
