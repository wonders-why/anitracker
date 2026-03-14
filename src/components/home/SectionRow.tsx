import { useRef, useEffect, useState } from 'react';

interface SectionRowProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  actionLabel?: string;
  onActionClick?: () => void;
  children: React.ReactNode;
  onEndReached?: () => void;
  className?: string;
}

export function SectionRow({
  title,
  subtitle,
  icon,
  actionLabel = 'See all',
  onActionClick,
  children,
  onEndReached,
  className = '',
}: SectionRowProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showLeft, setShowLeft] = useState(false);
  const [showRight, setShowRight] = useState(true);

  const handleScroll = () => {
    if (!scrollRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
    setShowLeft(scrollLeft > 20);
    setShowRight(scrollLeft + clientWidth < scrollWidth - 20);
    if (scrollLeft + clientWidth >= scrollWidth - 160 && onEndReached) onEndReached();
  };

  useEffect(() => {
    handleScroll();
    window.addEventListener('resize', handleScroll);
    return () => window.removeEventListener('resize', handleScroll);
  }, [children]);

  const scroll = (dir: 'left' | 'right') => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({
      left: dir === 'right' ? scrollRef.current.clientWidth * 0.75 : -scrollRef.current.clientWidth * 0.75,
      behavior: 'smooth',
    });
  };

  return (
    <section className={`py-5 relative group/section ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between px-6 md:px-8 mb-4">
        <div className="flex items-center gap-3">
          {icon && <div className="section-icon-wrap">{icon}</div>}
          <div>
            <h2 className="section-title text-lg md:text-xl">{title}</h2>
            {subtitle && (
              <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-muted)', letterSpacing: '0.02em' }}>
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {onActionClick && (
          <button
            onClick={onActionClick}
            className="flex items-center gap-1 text-xs font-semibold uppercase tracking-wider transition-colors"
            style={{ color: 'var(--color-text-muted)', letterSpacing: '0.08em' }}
            onMouseEnter={e => (e.currentTarget as HTMLElement).style.color = 'var(--color-accent)'}
            onMouseLeave={e => (e.currentTarget as HTMLElement).style.color = 'var(--color-text-muted)'}
          >
            {actionLabel}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        )}
      </div>

      {/* Track */}
      <div className="relative">
        {/* Left arrow */}
        {showLeft && (
          <button
            onClick={() => scroll('left')}
            className="scroll-arrow-btn absolute left-3 top-1/2 -translate-y-1/2 z-30 opacity-0 -translate-x-2 group-hover/section:opacity-100 group-hover/section:translate-x-0 transition-all duration-300"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
        )}

        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="flex overflow-x-auto gap-3 px-6 md:px-8 pb-3 pt-1 no-scrollbar"
          style={{ scrollPadding: '0 2rem' }}
        >
          {children}
        </div>

        {/* Right arrow */}
        {showRight && (
          <button
            onClick={() => scroll('right')}
            className="scroll-arrow-btn absolute right-3 top-1/2 -translate-y-1/2 z-30 opacity-0 translate-x-2 group-hover/section:opacity-100 group-hover/section:translate-x-0 transition-all duration-300"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        )}

        {/* Edge fades */}
        <div className="hidden md:block absolute top-0 left-0 w-10 h-full z-20 pointer-events-none" style={{ background: 'linear-gradient(to right, var(--color-bg-primary), transparent)' }} />
        <div className="hidden md:block absolute top-0 right-0 w-16 h-full z-20 pointer-events-none" style={{ background: 'linear-gradient(to left, var(--color-bg-primary), transparent)' }} />
      </div>
    </section>
  );
}
