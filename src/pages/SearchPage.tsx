import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useInfiniteQuery } from '@tanstack/react-query';
import { searchAnime } from '@/api/jikan';
import type { AnimeSearchParams } from '@/api/types';
import { FilterSidebar } from '@/components/search/FilterSidebar';
import { SearchResultGrid } from '@/components/search/SearchResultGrid';

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  // 1. Initialize local state from URL on mount
  const initialFilters: Partial<AnimeSearchParams> = {
    q: searchParams.get('q') || undefined,
    genres: searchParams.get('genre') || undefined, // from HomePage chips
    status: searchParams.get('status') as any || undefined,
    rating: searchParams.get('rating') as any || undefined,
    order_by: searchParams.get('order_by') as any || 'popularity',
    sort: searchParams.get('sort') as any || 'asc',
    min_score: searchParams.get('min_score') ? parseInt(searchParams.get('min_score')!) : undefined,
    sfw: searchParams.get('sfw') !== 'false', // Default true unless explicitly false
  };

  const [filters, setFilters] = useState<Partial<AnimeSearchParams>>(initialFilters);
  const [searchInput, setSearchInput] = useState(initialFilters.q || '');

  // 2. Query Hook setup for infinite scrolling
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isError,
    refetch
  } = useInfiniteQuery({
    queryKey: ['searchAnime', filters],
    queryFn: ({ pageParam = 1 }) => searchAnime({ ...filters, page: pageParam }),
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      if (lastPage.pagination.has_next_page) {
        return lastPage.pagination.current_page + 1;
      }
      return undefined;
    },
    staleTime: 5 * 60 * 1000,
  });

  // 3. Handlers
  const handleApplyFilters = (newFilters: Partial<AnimeSearchParams>) => {
    // Preserve search query if just updating sidebar
    const merged = { ...newFilters, q: searchInput || undefined };
    setFilters(merged);
    
    // Sync to URL
    const urlParams = new URLSearchParams();
    Object.entries(merged).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        urlParams.set(key, value.toString());
      }
    });
    setSearchParams(urlParams, { replace: true });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleApplyFilters({ ...filters, q: searchInput });
  };

  // Flatten infinite pages into single array
  const results = data?.pages.flatMap(page => page.data) || [];
  const paginationInfo = data?.pages[0]?.pagination;

  return (
    <div className="max-w-[1600px] mx-auto px-4 md:px-8 py-8 animate-fade-in">
      
      {/* Top Search Bar (Hero style) */}
      <div className="max-w-3xl mx-auto text-center mb-12">
        <h1 className="text-3xl md:text-5xl font-bold mb-6" style={{ fontFamily: 'var(--font-display)', color: 'var(--color-text-primary)' }}>
          Discover Archives
        </h1>
        
        <form onSubmit={handleSearchSubmit} className="relative group w-full">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <svg className="w-6 h-6 text-[var(--color-text-muted)] group-focus-within:text-[var(--color-accent)] transition-colors" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>
            </svg>
          </div>
          <input
            type="text"
            placeholder="Search for anime by title..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            className="w-full glass-heavy border border-[var(--color-border)] rounded-2xl py-4 pl-12 pr-16 text-lg outline-none focus:border-[var(--color-accent)] focus:bg-black/60 transition-all text-white placeholder-[var(--color-text-muted)] shadow-[var(--shadow-lg)]"
          />
          <button 
            type="submit"
            className="absolute right-2 top-2 bottom-2 px-6 rounded-xl font-bold bg-[var(--color-accent)] text-[var(--color-bg-primary)] hover:brightness-110 transition-all text-sm uppercase tracking-wider"
          >
            Search
          </button>
        </form>
      </div>

      <div className="flex flex-col md:flex-row gap-8 items-start">
        
        {/* Left Sidebar (Filters) */}
        <div className="w-full md:w-64 shrink-0 sticky top-24 z-20">
          <FilterSidebar 
            initialFilters={filters}
            onApplyFilters={handleApplyFilters}
          />
        </div>

        {/* Right Content (Grid) */}
        <div className="flex-1 min-w-0 flex flex-col items-center">
          
          {isError ? (
            <div className="w-full p-8 max-w-xl mx-auto glass-heavy border border-[var(--color-error)] rounded-2xl text-center">
              <h3 className="text-[var(--color-error)] font-bold text-lg mb-2">Search Failed</h3>
              <p className="text-[var(--color-text-secondary)] mb-4">The Anime API is currently rate limiting or unavailable.</p>
              <button 
                onClick={() => refetch()} 
                className="px-6 py-2 rounded-lg bg-[var(--color-bg-elevated)] border border-[var(--color-border)] hover:bg-[var(--color-bg-hover)] transition-colors"
                style={{ color: 'var(--color-text-primary)' }}
              >
                Try Again
              </button>
            </div>
          ) : (
            <SearchResultGrid 
              results={results}
              isLoading={isLoading && !isFetchingNextPage}
              isFetchingNextPage={isFetchingNextPage}
              pagination={paginationInfo}
              onLoadMore={() => fetchNextPage()}
              searchQuery={searchInput}
            />
          )}

        </div>
      </div>

    </div>
  );
}
