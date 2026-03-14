import { useQuery } from '@tanstack/react-query';
import { getTopAnime, getUpcomingAnime, getCurrentSeasonAnime } from '@/api/jikan';
import { HeroSpotlight } from '@/components/home/HeroSpotlight';
import { SectionRow } from '@/components/home/SectionRow';
import { AnimeCard, AnimeCardSkeleton } from '@/components/anime/AnimeCard';
import { useAuthStore } from '@/stores/authStore';
import { useRecommendationStore } from '@/stores/recommendationStore';

export function HomePage() {
  const { isConnected } = useAuthStore();
  const { recommendations, isComputing } = useRecommendationStore();

  // Queries
  const { data: topAiringData, isLoading: isLoadingAiring } = useQuery({
    queryKey: ['topAnime', 'airing'],
    queryFn: () => getTopAnime(undefined, 'airing', 1, 15),
    staleTime: 5 * 60 * 1000,
  });

  const { data: topPopularData, isLoading: isLoadingPopular } = useQuery({
    queryKey: ['topAnime', 'bypopularity'],
    queryFn: () => getTopAnime(undefined, 'bypopularity', 1, 15),
    staleTime: 60 * 60 * 1000,
  });

  const { data: currentSeasonData, isLoading: isLoadingCurrent } = useQuery({
    queryKey: ['seasonalAnime', 'now'],
    queryFn: () => getCurrentSeasonAnime(1, 15),
    staleTime: 60 * 60 * 1000,
  });

  const { data: upcomingData, isLoading: isLoadingUpcoming } = useQuery({
    queryKey: ['seasonalAnime', 'upcoming'],
    queryFn: () => getUpcomingAnime(1, 15),
    staleTime: 60 * 60 * 1000,
  });

  const heroAnime = topAiringData?.data[0] || null;
  const trendingList = topAiringData?.data.slice(1) || [];

  return (
    <div className="pb-12 animate-fade-in">
      {/* Hero Section */}
      <HeroSpotlight anime={heroAnime} isLoading={isLoadingAiring} />

      {/* Main Content Area */}
      <div className="flex flex-col gap-2 mt-8 md:-mt-12 relative z-20">
        
        {/* Row 1: Trending This Week (Airing) */}
        <div className="animate-fade-in-up stagger-1">
          <SectionRow
            title="Trending This Week"
            subtitle="The most hyped shows airing right now"
            actionLabel="View All Airing"
            icon={
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
              </svg>
            }
          >
            {isLoadingAiring
              ? Array.from({ length: 10 }).map((_, i) => <AnimeCardSkeleton key={i} size="lg" />)
              : trendingList.map((anime, idx) => (
                  <AnimeCard key={anime.mal_id} anime={anime} size="lg" rank={idx + 2} />
                ))}
          </SectionRow>
        </div>

        {/* Row 2: "For You" Recommendations (if connected) */}
        {isConnected && recommendations.length > 0 && (
          <div className="animate-fade-in-up stagger-2">
            <SectionRow
              title="Recommended For You"
              subtitle="Based on your MAL watch history and ratings"
              icon={
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
              }
            >
              {isComputing
                ? Array.from({ length: 10 }).map((_, i) => <AnimeCardSkeleton key={i} size="md" />)
                : recommendations.slice(0, 15).map((anime) => (
                    <AnimeCard key={anime.mal_id} anime={anime} size="md" />
                  ))}
            </SectionRow>
          </div>
        )}

        {/* Connect CTA (if not connected) */}
        {!isConnected && (
          <div className="animate-fade-in-up stagger-2 px-4 md:px-8 py-6">
            <div 
              className="rounded-2xl p-6 md:p-8 flex flex-col items-center text-center relative overflow-hidden glass-heavy"
              style={{ border: '1px solid var(--color-border-accent)' }}
            >
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[rgba(212,168,67,0.05)] to-transparent" />
              <div 
                className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 relative z-10"
                style={{ background: 'var(--color-bg-primary)', color: 'var(--color-accent)' }}
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H5c-1.1 0-2 .9-2 2v2M21 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75M7 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />
                </svg>
              </div>
              <h3 className="text-xl md:text-2xl font-bold mb-2 relative z-10" style={{ fontFamily: 'var(--font-display)', color: 'var(--color-text-primary)' }}>
                Unlock Personalized Picks
              </h3>
              <p className="max-w-md text-sm mb-6 relative z-10" style={{ color: 'var(--color-text-secondary)' }}>
                Connect your MyAnimeList account to let our algorithm analyze your taste and predict what you'll enjoy next.
              </p>
              <button
                className="px-6 py-2.5 rounded-lg text-sm font-semibold transition-all relative z-10"
                style={{
                  background: 'linear-gradient(135deg, var(--color-accent), var(--color-accent-dark))',
                  color: 'var(--color-bg-primary)',
                  boxShadow: 'var(--shadow-glow)',
                }}
              >
                Connect MAL Account
              </button>
            </div>
          </div>
        )}

        {/* Row 3: Current Season */}
        <div className="animate-fade-in-up stagger-3">
          <SectionRow
            title="Current Season"
            subtitle="Catching up with the latest broadcasts"
            actionLabel="View All"
            icon={
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="7" width="20" height="15" rx="2" ry="2" />
                <polyline points="17 2 12 7 7 2" />
              </svg>
            }
          >
            {isLoadingCurrent
              ? Array.from({ length: 10 }).map((_, i) => <AnimeCardSkeleton key={i} size="md" />)
              : currentSeasonData?.data.map((anime) => (
                  <AnimeCard key={anime.mal_id} anime={anime} size="md" />
                ))}
          </SectionRow>
        </div>

        {/* Row 4: All-Time Popular */}
        <div className="animate-fade-in-up stagger-4">
          <SectionRow
            title="All-Time Popular"
            subtitle="The classics everyone connects with"
            actionLabel="View All"
            icon={
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3" />
              </svg>
            }
          >
            {isLoadingPopular
              ? Array.from({ length: 15 }).map((_, i) => <AnimeCardSkeleton key={i} size="md" />)
              : topPopularData?.data.map((anime) => (
                  <AnimeCard key={anime.mal_id} anime={anime} size="md" />
                ))}
          </SectionRow>
        </div>

        {/* Row 5: Upcoming Next Season */}
        <div className="animate-fade-in-up stagger-5 pb-8">
          <SectionRow
            title="Coming Soon"
            subtitle="Build your watchlist for the upcoming season"
            actionLabel="View All"
            icon={
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
            }
          >
            {isLoadingUpcoming
              ? Array.from({ length: 10 }).map((_, i) => <AnimeCardSkeleton key={i} size="md" />)
              : upcomingData?.data.map((anime) => (
                  <AnimeCard key={anime.mal_id} anime={anime} size="md" />
                ))}
          </SectionRow>
        </div>

      </div>
    </div>
  );
}
