import { useQuery } from '@tanstack/react-query';
import { getAnimeRecommendations } from '@/api/jikan';
import { SectionRow } from '@/components/home/SectionRow';
import { AnimeCard, AnimeCardSkeleton } from '@/components/anime/AnimeCard';

interface SimilarAnimeRowProps {
  animeId: number;
}

export function SimilarAnimeRow({ animeId }: SimilarAnimeRowProps) {
  const { data, isLoading, error } = useQuery({
    queryKey: ['animeRecommendations', animeId],
    queryFn: () => getAnimeRecommendations(animeId),
    staleTime: 24 * 60 * 60 * 1000,
  });

  if (error || (!isLoading && (!data?.data || data.data.length === 0))) {
    return null; /* Hide row entirely if no recommendations exist */
  }

  return (
    <div className="mt-12 animate-fade-in-up stagger-5 border-t border-[var(--color-border)] pt-8">
      <SectionRow
        title="More Like This"
        subtitle="Viewers of this archive also enjoyed..."
        className="px-0 py-0"
        icon={
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
            <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
            <line x1="12" y1="22.08" x2="12" y2="12" />
          </svg>
        }
      >
        {isLoading
          ? Array.from({ length: 10 }).map((_, i) => <AnimeCardSkeleton key={i} size="md" />)
          : data?.data.map((rec) => (
              <AnimeCard key={rec.entry.mal_id} anime={rec.entry as any} size="md" />
            ))}
      </SectionRow>
    </div>
  );
}
