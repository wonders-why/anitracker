import { useState, useEffect } from 'react';
import type { AnimeSearchParams } from '@/api/types';

interface FilterSidebarProps {
  initialFilters: Partial<AnimeSearchParams>;
  onApplyFilters: (filters: Partial<AnimeSearchParams>) => void;
}

// Static options based on Jikan/MAL API
const STATUS_OPTIONS = [
  { value: 'airing', label: 'Currently Airing' },
  { value: 'complete', label: 'Completed' },
  { value: 'upcoming', label: 'Upcoming' },
];

const RATING_OPTIONS = [
  { value: 'g', label: 'G - All Ages' },
  { value: 'pg', label: 'PG - Children' },
  { value: 'pg13', label: 'PG-13 - Teens 13 or older' },
  { value: 'r17', label: 'R - 17+ (violence & profanity)' },
  { value: 'r', label: 'R+ - Mild Nudity' },
  { value: 'rx', label: 'Rx - Hentai' },
];

const SORT_OPTIONS = [
  { value: 'mal_id', label: 'ID' },
  { value: 'title', label: 'Title' },
  { value: 'start_date', label: 'Start Date' },
  { value: 'end_date', label: 'End Date' },
  { value: 'episodes', label: 'Episodes' },
  { value: 'score', label: 'Score' },
  { value: 'scored_by', label: 'Scored By' },
  { value: 'rank', label: 'Rank' },
  { value: 'popularity', label: 'Popularity' },
  { value: 'members', label: 'Members' },
  { value: 'favorites', label: 'Favorites' },
];

export function FilterSidebar({ initialFilters, onApplyFilters }: FilterSidebarProps) {
  const [filters, setFilters] = useState<Partial<AnimeSearchParams>>(initialFilters);
  const [isExpanded, setIsExpanded] = useState(false); // For mobile

  // Sync internal state if URL changes externally
  useEffect(() => {
    setFilters(initialFilters);
  }, [initialFilters]);

  const handleChange = (key: keyof AnimeSearchParams, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    const defaultFilters: Partial<AnimeSearchParams> = {
      q: filters.q, // keep search query
      order_by: 'popularity',
      sort: 'asc',
    };
    setFilters(defaultFilters);
    onApplyFilters(defaultFilters);
    setIsExpanded(false);
  };

  return (
    <>
      {/* Mobile Toggle Button */}
      <button 
        className="md:hidden w-full flex items-center justify-between p-4 glass-heavy rounded-xl mb-4 text-[var(--color-text-primary)] font-bold border border-[var(--color-border)]"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <span className="flex items-center gap-2">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
          </svg>
          Filters & Sorting
        </span>
        <svg 
          className={`transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`}
          width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {/* Sidebar Content */}
      <div 
        className={`
          flex flex-col gap-6 glass-heavy p-6 rounded-2xl border border-[var(--color-border)] transition-all duration-300
          ${isExpanded ? 'max-h-[2000px] opacity-100 mb-6' : 'max-h-0 md:max-h-none opacity-0 md:opacity-100 overflow-hidden md:overflow-visible hidden md:flex'}
        `}
      >
        {/* Sorting Section */}
        <div>
          <h3 className="font-bold mb-3 uppercase tracking-wider text-xs" style={{ color: 'var(--color-text-muted)' }}>
            Sorting
          </h3>
          <div className="flex flex-col gap-3">
            <select
              title="Sort By"
              value={filters.order_by || 'popularity'}
              onChange={(e) => handleChange('order_by', e.target.value)}
              className="w-full bg-[var(--color-bg-elevated)] border border-[var(--color-border)] rounded-lg px-3 py-2 text-sm text-[var(--color-text-primary)] outline-none focus:border-[var(--color-accent)]"
            >
              {SORT_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
            
            <div className="flex bg-[var(--color-bg-elevated)] border border-[var(--color-border)] rounded-lg overflow-hidden p-1">
              <button
                className={`flex-1 py-1.5 text-xs font-bold uppercase tracking-wider rounded-md transition-colors ${
                  filters.sort === 'asc' || !filters.sort ? 'bg-[var(--color-bg-surface)] text-[var(--color-text-primary)] shadow' : 'text-[var(--color-text-muted)] hover:text-white'
                }`}
                onClick={() => handleChange('sort', 'asc')}
              >
                Asc
              </button>
              <button
                className={`flex-1 py-1.5 text-xs font-bold uppercase tracking-wider rounded-md transition-colors ${
                  filters.sort === 'desc' ? 'bg-[var(--color-bg-surface)] text-[var(--color-text-primary)] shadow' : 'text-[var(--color-text-muted)] hover:text-white'
                }`}
                onClick={() => handleChange('sort', 'desc')}
              >
                Desc
              </button>
            </div>
          </div>
        </div>

        <div className="h-px bg-[var(--color-border-light)] w-full" />

        {/* Filters Section */}
        <div>
          <h3 className="font-bold mb-3 uppercase tracking-wider text-xs" style={{ color: 'var(--color-text-muted)' }}>
            Filters
          </h3>
          
          <div className="flex flex-col gap-4">
            {/* Status */}
            <div>
              <label className="text-xs text-[var(--color-text-muted)] block mb-1.5">Airing Status</label>
              <select
                title="Airing Status"
                value={filters.status || ''}
                onChange={(e) => handleChange('status', e.target.value || undefined)}
                className="w-full bg-[var(--color-bg-elevated)] border border-[var(--color-border)] rounded-lg px-3 py-2 text-sm text-[var(--color-text-primary)] outline-none focus:border-[var(--color-accent)]"
              >
                <option value="">Any Status</option>
                {STATUS_OPTIONS.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>

            {/* Rating */}
            <div>
              <label className="text-xs text-[var(--color-text-muted)] block mb-1.5">Age Rating</label>
              <select
                title="Age Rating"
                value={filters.rating || ''}
                onChange={(e) => handleChange('rating', e.target.value || undefined)}
                className="w-full bg-[var(--color-bg-elevated)] border border-[var(--color-border)] rounded-lg px-3 py-2 text-sm text-[var(--color-text-primary)] outline-none focus:border-[var(--color-accent)]"
              >
                <option value="">Any Rating</option>
                {RATING_OPTIONS.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>

            {/* Minimum Score */}
            <div>
              <label className="flex justify-between text-xs text-[var(--color-text-muted)] mb-1.5">
                <span>Minimum Score</span>
                <span className="font-bold text-[var(--color-text-primary)]">{filters.min_score || 0}</span>
              </label>
              <input
                type="range"
                min="0" max="10" step="1"
                title="Minimum Score"
                value={filters.min_score || 0}
                onChange={(e) => handleChange('min_score', parseInt(e.target.value, 10) || undefined)}
                className="w-full accent-[var(--color-accent)] h-1.5 bg-[var(--color-bg-hover)] rounded-lg appearance-none cursor-pointer"
              />
            </div>
            
            {/* Safe Area Toggle */}
            <label className="flex items-center gap-3 cursor-pointer group mt-2">
              <input 
                type="checkbox" 
                checked={filters.sfw !== false} // DEFAULT safe for work
                onChange={(e) => handleChange('sfw', e.target.checked)}
                className="w-4 h-4 rounded border-[var(--color-border)] bg-[var(--color-bg-elevated)] text-[var(--color-accent)] focus:ring-[var(--color-accent)]"
              />
              <span className="text-sm font-medium group-hover:text-white transition-colors" style={{ color: 'var(--color-text-secondary)' }}>
                Hide NSFW Content (SFW)
              </span>
            </label>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-2 mt-4 pt-4 border-t border-[var(--color-border-light)]">
          <button
            onClick={() => {
              onApplyFilters(filters);
              setIsExpanded(false);
            }}
            className="w-full py-2.5 rounded-lg text-sm font-bold transition-all bg-[var(--color-accent)] text-[var(--color-bg-primary)] hover:brightness-110 shadow-[var(--shadow-md)]"
          >
            Apply Filters
          </button>
          
          <button
            onClick={clearFilters}
            className="w-full py-2.5 rounded-lg text-sm font-bold transition-all bg-[var(--color-bg-surface)] text-[var(--color-text-secondary)] hover:text-white hover:bg-[var(--color-bg-hover)]"
          >
            Clear All
          </button>
        </div>

      </div>
    </>
  );
}
