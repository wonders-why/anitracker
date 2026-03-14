import { useRef, useEffect, useState } from 'react';

interface SectionRowProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  actionHref?: string;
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
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(true);

  // Handle scroll events to show/hide arrows and trigger pagination
  const handleScroll = () => {
    if (!scrollRef.current) return;
    
    const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
    
    setShowLeftArrow(scrollLeft > 20);
    
    // Check if we're near the end (within 150px)
    const isNearEnd = scrollLeft + clientWidth >= scrollWidth - 150;
    setShowRightArrow(scrollLeft + clientWidth < scrollWidth - 20);
    
    if (isNearEnd && onEndReached) {
      onEndReached();
    }
  };

  // Check initial scroll state
  useEffect(() => {
    handleScroll();
    window.addEventListener('resize', handleScroll);
    return () => window.removeEventListener('resize', handleScroll);
  }, [children]);

  // Smooth scroll functions
  const scroll = (direction: 'left' | 'right') => {
    if (!scrollRef.current) return;
    
    const { clientWidth } = scrollRef.current;
    const scrollAmount = clientWidth * 0.75; // Scroll 75% of visible width
    
    scrollRef.current.scrollBy({
      left: direction === 'right' ? scrollAmount : -scrollAmount,
      behavior: 'smooth',
    });
  };

  return (
    <section className={`py-6 relative group/section ${className}`}>
      {/* Header */}
      <div className="flex items-end justify-between px-4 md:px-8 mb-4">
        <div className="flex items-center gap-3">
          {icon && (
            <div 
              className="flex items-center justify-center w-8 h-8 rounded-lg shrink-0"
              style={{ 
                background: 'var(--color-bg-elevated)',
                color: 'var(--color-accent)'
              }}
            >
              {icon}
            </div>
          )}
          <div>
            <h2 
              className="text-xl md:text-2xl font-bold tracking-wide"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {title}
            </h2>
            {subtitle && (
              <p className="text-sm mt-0.5" style={{ color: 'var(--color-text-secondary)' }}>
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {onActionClick && (
          <button
            onClick={onActionClick}
            className="text-sm font-medium hover:underline transition-all flex items-center gap-1"
            style={{ color: 'var(--color-accent)' }}
          >
            {actionLabel}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        )}
      </div>

      {/* Scrollable Track Container */}
      <div className="relative">
        {/* Left Arrow */}
        <button
          onClick={() => scroll('left')}
          className={`
            absolute left-2 top-1/2 -translate-y-1/2 z-30 w-12 h-12 rounded-full flex items-center justify-center
            glass-heavy transition-all duration-300 md:opacity-0 md:-translate-x-4 md:group-hover/section:translate-x-0 md:group-hover/section:opacity-100
            ${showLeftArrow ? 'visible' : 'invisible opacity-0'}
          `}
          style={{ color: 'var(--color-text-primary)', boxShadow: 'var(--shadow-lg)' }}
          aria-label="Scroll left"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        {/* The Track */}
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="flex overflow-x-auto gap-4 px-4 md:px-8 pb-4 pt-2 no-scrollbar snap-x snap-mandatory"
          style={{ scrollPadding: '0 2rem' }}
        >
          {children}
        </div>

        {/* Right Arrow */}
        <button
          onClick={() => scroll('right')}
          className={`
            absolute right-2 top-1/2 -translate-y-1/2 z-30 w-12 h-12 rounded-full flex items-center justify-center
            glass-heavy transition-all duration-300 md:opacity-0 md:translate-x-4 md:group-hover/section:translate-x-0 md:group-hover/section:opacity-100
            ${showRightArrow ? 'visible' : 'invisible opacity-0'}
          `}
          style={{ color: 'var(--color-text-primary)', boxShadow: 'var(--shadow-lg)' }}
          aria-label="Scroll right"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>

        {/* Side Gradients for Desktop */}
        <div className="hidden md:block absolute top-0 left-0 w-8 h-full z-20 pointer-events-none bg-gradient-to-r from-[var(--color-bg-primary)] to-transparent" />
        <div className="hidden md:block absolute top-0 right-0 w-12 h-full z-20 pointer-events-none bg-gradient-to-l from-[var(--color-bg-primary)] to-transparent" />
      </div>
    </section>
  );
}
