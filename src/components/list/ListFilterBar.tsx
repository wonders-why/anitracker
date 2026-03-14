import type { UserAnimeItem } from '@/api/types';

export type SortOption = 'title' | 'score' | 'progress' | 'updated';

interface ListFilterBarProps {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  sortBy: SortOption;
  setSortBy: (sort: SortOption) => void;
  sortDesc: boolean;
  setSortDesc: (desc: boolean) => void;
  totalItems: number;
}

export function ListFilterBar({
  searchTerm, setSearchTerm,
  sortBy, setSortBy,
  sortDesc, setSortDesc,
  totalItems
}: ListFilterBarProps) {
  return (
    <div className="flex flex-col md:flex-row gap-4 items-center justify-between mb-6 animate-fade-in">
      {/* Search Input */}
      <div className="relative w-full md:w-64 shrink-0">
        <svg 
          className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]"
          width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
        >
          <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
        </svg>
        <input
          type="text"
          placeholder={`Search ${totalItems} entries...`}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-[var(--color-bg-elevated)] border border-[var(--color-border)] rounded-lg pl-10 pr-4 py-2 text-sm outline-none focus:border-[var(--color-accent)] transition-colors text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] group hover:border-[var(--color-border-light)]"
        />
        {searchTerm && (
          <button 
            onClick={() => setSearchTerm('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)] hover:text-white"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        )}
      </div>

      {/* Sort Controls */}
      <div className="flex items-center gap-2 w-full md:w-auto">
        <span className="text-xs uppercase font-semibold text-[var(--color-text-muted)] mr-2 shrink-0">
          Sort By
        </span>
        
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortOption)}
          className="flex-1 md:flex-none bg-[var(--color-bg-elevated)] border border-[var(--color-border)] rounded-lg px-3 py-2 text-sm outline-none focus:border-[var(--color-accent)] transition-colors text-[var(--color-text-primary)] cursor-pointer"
        >
          <option value="updated">Last Updated</option>
          <option value="title">Title (A-Z)</option>
          <option value="score">Your Score</option>
          <option value="progress">Progress %</option>
        </select>

        <button
          onClick={() => setSortDesc(!sortDesc)}
          className="w-10 h-10 flex flex-center rounded-lg bg-[var(--color-bg-elevated)] border border-[var(--color-border)] hover:bg-[var(--color-bg-hover)] transition-colors shrink-0 text-[var(--color-text-primary)]"
          title={sortDesc ? "Descending" : "Ascending"}
        >
          {sortDesc ? (
             <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
               <polyline points="7 14 12 19 17 14" />
               <line x1="12" y1="5" x2="12" y2="19" />
             </svg>
          ) : (
             <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
               <polyline points="17 10 12 5 7 10" />
               <line x1="12" y1="19" x2="12" y2="5" />
             </svg>
          )}
        </button>
      </div>
    </div>
  );
}
