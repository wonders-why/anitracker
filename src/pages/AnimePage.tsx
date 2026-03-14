import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getAnimeById } from '@/api/jikan';
import { useHistoryStore } from '@/stores/historyStore';
import { PageLoader } from '@/components/ui/PageLoader';
import { ErrorCard } from '@/components/ui/ErrorCard';

// Detail Components
import { InfoPanel } from '@/components/detail/InfoPanel';
import { ScoreSection } from '@/components/detail/ScoreSection';
import { CharactersSection } from '@/components/detail/CharactersSection';
import { SynopsisSection } from '@/components/detail/SynopsisSection';
import { StaffSection } from '@/components/detail/StaffSection';
import { UserActionPanel } from '@/components/detail/UserActionPanel';
import { EnjoymentWidget } from '@/components/detail/EnjoymentWidget';
import { SimilarAnimeRow } from '@/components/detail/SimilarAnimeRow';

export function AnimePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const animeId = parseInt(id || '0', 10);

  const { addToHistory } = useHistoryStore();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['anime', animeId],
    queryFn: () => getAnimeById(animeId),
    enabled: animeId > 0,
    staleTime: 60 * 60 * 1000,
  });

  const anime = data?.data;

  // Add to history when loaded
  useEffect(() => {
    if (anime) {
      addToHistory({
        mal_id: anime.mal_id,
        title: anime.title_english || anime.title,
        imageUrl: anime.images.webp?.large_image_url || anime.images.jpg?.large_image_url || '',
      });
    }
  }, [anime, addToHistory]);

  if (isLoading) {
    return <PageLoader message="LOADING ARCHIVES..." fullScreen />;
  }

  if (error || !anime) {
    return (
      <div className="p-8 max-w-2xl mx-auto mt-20">
        <ErrorCard 
          title="Archive Not Found" 
          message="We could not retrieve the records for this anime. It may not exist or the API is currently rate limiting."
          onRetry={() => refetch()} 
        />
        <button
          onClick={() => navigate(-1)}
          className="mt-6 px-4 py-2 text-sm font-semibold rounded-lg bg-[var(--color-bg-elevated)] hover:bg-[var(--color-bg-hover)] transition-colors text-[var(--color-text-primary)]"
        >
          &larr; Go Back
        </button>
      </div>
    );
  }

  const bgImage = anime.trailer?.images?.maximum_image_url 
    || anime.images.webp?.large_image_url;

  return (
    <div className="pb-24 animate-fade-in">
      
      {/* Cinematic Header Backdrop */}
      <div className="relative w-full h-[50vh] min-h-[400px] max-h-[600px] bg-zinc-900 border-b border-[var(--color-border)]">
        {bgImage && (
          <img
            src={bgImage}
            alt="Backdrop"
            className="w-full h-full object-cover opacity-30 blur-sm scale-105"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-bg-primary)] via-transparent to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[var(--color-bg-primary)] via-[var(--color-bg-primary)]/80 to-transparent" />
      </div>

      {/* Main Content Layout */}
      <div className="max-w-[1400px] mx-auto px-4 md:px-8 -mt-32 md:-mt-48 relative z-10 flex flex-col lg:flex-row gap-8">
        
        {/* Left Column (Sticky Sidebar) */}
        <div className="w-full lg:w-72 shrink-0 flex flex-col gap-6 animate-fade-in-up stagger-1">
          {/* Main Cover Art */}
          <div 
            className="w-48 lg:w-full max-w-xs mx-auto aspect-[2/3] rounded-2xl overflow-hidden glass-heavy p-1.5 shadow-2xl"
            style={{ boxShadow: 'var(--shadow-xl)' }}
          >
            <img 
              src={anime.images.webp?.large_image_url || anime.images.jpg?.large_image_url} 
              alt={anime.title}
              className="w-full h-full object-cover rounded-xl"
            />
          </div>

          <UserActionPanel anime={anime} />
          
          <div className="hidden lg:block">
            <InfoPanel anime={anime} />
          </div>
        </div>

        {/* Right Column (Scrollable Detail) */}
        <div className="flex-1 min-w-0 flex flex-col gap-8">
          
          {/* Header Info */}
          <div className="animate-fade-in-up stagger-2">
            <h1 
              className="text-4xl md:text-5xl lg:text-6xl font-bold mb-4 leading-tight" 
              style={{ fontFamily: 'var(--font-display)', color: 'var(--color-text-primary)' }}
            >
              {anime.title_english || anime.title}
            </h1>
            
            <div className="flex flex-wrap items-center gap-3 text-sm font-semibold mb-6">
              {anime.status === 'Currently Airing' && (
                <span className="px-3 py-1 rounded-full bg-[var(--color-accent)] text-[var(--color-bg-primary)] tracking-wider uppercase text-xs">
                  Airing
                </span>
              )}
              {anime.rating && (
                <span className="px-3 py-1 rounded-full border border-[var(--color-border)] text-[var(--color-text-secondary)]">
                  {anime.rating.split(' ')[0]}
                </span>
              )}
              {anime.source && (
                <span className="px-3 py-1 rounded-full bg-[var(--color-bg-elevated)] text-[var(--color-text-primary)]">
                  {anime.source}
                </span>
              )}
              <span className="px-3 py-1 text-[var(--color-accent-light)]">
                {anime.type}
              </span>
            </div>

            <div className="flex flex-wrap gap-2 mb-8">
              {anime.genres.map((g) => (
                <button
                  key={g.mal_id}
                  onClick={() => navigate(`/search?genre=${g.mal_id}`)}
                  className="px-4 py-1.5 rounded-full text-sm font-medium transition-colors border border-[rgba(255,255,255,0.1)] hover:border-[var(--color-accent)] hover:bg-[var(--color-accent-glow)] text-[var(--color-text-primary)]"
                >
                  {g.name}
                </button>
              ))}
            </div>
          </div>

          <div className="animate-fade-in-up stagger-3">
            <ScoreSection anime={anime} />
            <EnjoymentWidget anime={anime} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 animate-fade-in-up stagger-3">
            <div className="md:col-span-2">
              <SynopsisSection anime={anime} />
            </div>
            <div className="flex flex-col gap-8">
              <div className="block lg:hidden">
                <InfoPanel anime={anime} />
              </div>
              <StaffSection animeId={anime.mal_id} />
            </div>
          </div>

          <CharactersSection animeId={anime.mal_id} />
          <SimilarAnimeRow animeId={anime.mal_id} />

        </div>
      </div>
    </div>
  );
}
