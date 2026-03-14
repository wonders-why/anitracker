import type { Anime, JikanPagination } from '@/api/types';
import { AnimeCard, AnimeCardSkeleton } from '@/components/anime/AnimeCard';
import { EmptyState } from '@/components/ui/EmptyState';

interface SearchResultGridProps {
  results: Anime[];
  isLoading: boolean;
  isFetchingNextPage: boolean;
  pagination?: JikanPagination;
  onLoadMore: () => void;
  searchQuery: string;
}

export function SearchResultGrid({
  results,
  isLoading,
  isFetchingNextPage,
  pagination,
  onLoadMore,
  searchQuery
}: SearchResultGridProps) {
  
  // Initial Loading State
  if (isLoading) {
    return (
      <div className="flex-1 w-full">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6 w-full max-w-full">
          {Array.from({ length: 24 }).map((_, i) => (
            <div key={i} className="w-full flex justify-center">
              <AnimeCardSkeleton size="lg" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Empty State
  if (results.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <EmptyState
          icon={
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
              <path d="M11 8v6M8 11h6" opacity="0.5" />
            </svg>
          }
          title="No Archives Found"
          message={searchQuery 
            ? `We couldn't find any anime matching "${searchQuery}" with your current filters.`
            : "Adjust your filters to discover new anime."}
        />
      </div>
    );
  }

  // Results Grid
  return (
    <div className="flex-1 animate-fade-in flex flex-col items-center">
      
      {/* Top Results count */}
      <div className="w-full mb-6 flex items-center justify-between text-sm text-[var(--color-text-secondary)]">
        <span>
          Found <strong className="text-[var(--color-text-primary)]">{pagination?.items.total.toLocaleString() || results.length}</strong> results
        </span>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 md:gap-6 justify-items-center w-full">
        {results.map((anime, idx) => (
          <div 
            key={`${anime.mal_id}-${idx}`} // Use idx to prevent key collisions on duplicate fetches
            className="animate-fade-in-up w-full flex justify-center"
            style={{ animationDelay: `${(idx % 12) * 50}ms` }}
          >
            <AnimeCard anime={anime} size="lg" />
          </div>
        ))}

        {/* Loading More Skeletons */}
        {isFetchingNextPage && Array.from({ length: 6 }).map((_, i) => (
          <div key={`loading-${i}`} className="w-full flex justify-center">
            <AnimeCardSkeleton size="lg" />
          </div>
        ))}
      </div>

      {/* Load More Button */}
      {pagination?.has_next_page && !isFetchingNextPage && (
        <div className="mt-12 mb-8 flex justify-center">
          <button
            onClick={onLoadMore}
            className="px-8 py-3 rounded-xl font-bold transition-all text-sm uppercase tracking-wider border border-[var(--color-border)] bg-[var(--color-bg-elevated)] hover:bg-[var(--color-bg-hover)] hover:border-[var(--color-accent)] text-[var(--color-text-primary)] shadow-sm"
          >
            Load More Results
          </button>
        </div>
      )}

      {/* End of results */}
      {!pagination?.has_next_page && results.length > 0 && (
        <div className="mt-12 mb-8 text-center text-sm font-semibold uppercase tracking-widest text-[var(--color-text-muted)]">
          End of Results
        </div>
      )}
    </div>
  );
}
