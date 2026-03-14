import { useQuery } from '@tanstack/react-query';
import { getAnimeCharacters } from '@/api/jikan';
import { Skeleton } from '@/components/ui/Skeleton';

interface CharactersSectionProps {
  animeId: number;
}

export function CharactersSection({ animeId }: CharactersSectionProps) {
  const { data, isLoading, error } = useQuery({
    queryKey: ['animeCharacters', animeId],
    queryFn: () => getAnimeCharacters(animeId),
    staleTime: 24 * 60 * 60 * 1000, // 24 hours
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <Skeleton key={i} className="h-24" />
        ))}
      </div>
    );
  }

  if (error || !data?.data) return null;

  // Filter out Main/Supporting and sort by favorites, take top 8
  const characters = data.data
    .sort((a, b) => b.favorites - a.favorites)
    .slice(0, 8);

  if (characters.length === 0) return null;

  return (
    <div className="mt-12 animate-fade-in-up stagger-4">
      <h3 className="text-2xl font-bold mb-6" style={{ fontFamily: 'var(--font-display)', color: 'var(--color-text-primary)' }}>
        Main Characters
      </h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {characters.map((charData) => {
          const japaneseVA = charData.voice_actors.find((va) => va.language === 'Japanese');

          return (
            <div 
              key={charData.character.mal_id} 
              className="flex items-stretch rounded-xl overflow-hidden glass transition-transform hover:-translate-y-1 hover:shadow-lg"
            >
              {/* Character Side */}
              <div className="flex-1 flex p-2 gap-3 items-center border-r" style={{ borderColor: 'var(--color-border-light)' }}>
                <img 
                  src={charData.character.images.webp.image_url} 
                  alt={charData.character.name}
                  className="w-12 h-16 object-cover rounded-lg shrink-0 bg-zinc-800"
                  loading="lazy"
                />
                <div className="flex flex-col min-w-0">
                  <span className="text-sm font-bold truncate text-[var(--color-text-primary)]" title={charData.character.name}>
                    {charData.character.name.split(',').reverse().join(' ').trim()}
                  </span>
                  <span className="text-xs text-[var(--color-text-secondary)] mt-0.5 relative pr-4">
                    {charData.role}
                  </span>
                </div>
              </div>

              {/* VA Side (if Japanese VA exists) */}
              {japaneseVA ? (
                <div className="flex-1 flex p-2 gap-3 items-center flex-row-reverse text-right bg-white/5">
                  <img 
                    src={japaneseVA.person.images.jpg.image_url} 
                    alt={japaneseVA.person.name}
                    className="w-12 h-16 object-cover rounded-lg shrink-0 bg-zinc-800"
                    loading="lazy"
                  />
                  <div className="flex flex-col min-w-0 items-end">
                    <span className="text-sm font-bold truncate text-[var(--color-text-primary)] w-full block" title={japaneseVA.person.name}>
                      {japaneseVA.person.name.split(',').reverse().join(' ').trim()}
                    </span>
                    <span className="text-xs text-[var(--color-text-secondary)] mt-0.5">
                      {japaneseVA.language}
                    </span>
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex items-center justify-center bg-white/5">
                  <span className="text-xs text-[var(--color-text-muted)]">No JP VA</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
