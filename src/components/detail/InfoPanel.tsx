import type { Anime } from '@/api/types';

interface InfoPanelProps {
  anime: Anime;
}

export function InfoPanel({ anime }: InfoPanelProps) {
  const infoItems = [
    { label: 'Format', value: anime.type },
    { label: 'Episodes', value: anime.episodes || 'Unknown' },
    { label: 'Status', value: anime.status },
    { label: 'Season', value: anime.season ? `${anime.season} ${anime.year}` : 'Unknown' },
    { label: 'Duration', value: anime.duration },
    { label: 'Source', value: anime.source },
    { 
      label: 'Studios', 
      value: anime.studios.length > 0 ? anime.studios.map(s => s.name).join(', ') : 'Unknown' 
    },
    { 
      label: 'Producers', 
      value: anime.producers.length > 0 ? anime.producers.map(p => p.name).join(', ') : 'Unknown' 
    },
    { label: 'Rating', value: anime.rating },
    { label: 'Aired', value: anime.aired.string },
  ];

  return (
    <div className="glass-heavy rounded-2xl p-6 h-full border border-[var(--color-border)]">
      <h3 className="text-lg font-bold mb-4" style={{ fontFamily: 'var(--font-display)', color: 'var(--color-text-primary)' }}>
        Information
      </h3>
      
      <div className="flex flex-col gap-3">
        {infoItems.map((item, idx) => (
          item.value && (
            <div key={idx} className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4 border-b pb-2 last:border-0" style={{ borderColor: 'var(--color-border-light)' }}>
              <span className="text-xs font-semibold uppercase tracking-wider w-24 shrink-0" style={{ color: 'var(--color-text-muted)' }}>
                {item.label}
              </span>
              <span className="text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>
                {item.value}
              </span>
            </div>
          )
        ))}
      </div>

      {/* Alternative Titles */}
      {(anime.title_japanese || anime.title_english) && (
        <div className="mt-6 pt-4 border-t" style={{ borderColor: 'var(--color-border-light)' }}>
          <h4 className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--color-text-muted)' }}>
            Alternative Titles
          </h4>
          <div className="flex flex-col gap-1 text-sm text-[var(--color-text-secondary)]">
            {anime.title_english && (
              <p><span className="font-semibold text-[var(--color-text-primary)] mr-2">English:</span> {anime.title_english}</p>
            )}
            {anime.title_japanese && (
              <p><span className="font-semibold text-[var(--color-text-primary)] mr-2">Japanese:</span> {anime.title_japanese}</p>
            )}
            {anime.titles.filter(t => t.type === 'Synonym').length > 0 && (
              <p>
                <span className="font-semibold text-[var(--color-text-primary)] mr-2">Synonyms:</span> 
                {anime.titles.filter(t => t.type === 'Synonym').map(t => t.title).join(', ')}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
