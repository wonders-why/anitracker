import type { Anime } from '@/api/types';

interface ScoreSectionProps {
  anime: Anime;
}

export function ScoreSection({ anime }: ScoreSectionProps) {
  // Format numbers (e.g., 1234567 -> 1.2M or 1,234,567)
  const formatNumber = (num: number | null) => {
    if (!num) return 'N/A';
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num.toLocaleString();
  };

  // Calculate percentage around a circle for the score gauge
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const scorePercent = anime.score ? (anime.score / 10) * 100 : 0;
  const strokeDashoffset = circumference - (scorePercent / 100) * circumference;

  return (
    <div className="glass-heavy rounded-2xl p-6 flex flex-col md:flex-row gap-8 items-center md:items-start h-full border border-[var(--color-border)]">
      
      {/* Score Circular Gauge */}
      <div className="flex flex-col items-center shrink-0">
        <div className="relative w-24 h-24 flex items-center justify-center mb-2">
          {/* Background circle */}
          <svg className="absolute inset-0 w-full h-full -rotate-90">
            <circle
              cx="48"
              cy="48"
              r={radius}
              stroke="var(--color-border)"
              strokeWidth="6"
              fill="none"
            />
            {/* Foreground animated circle */}
            <circle
              cx="48"
              cy="48"
              r={radius}
              stroke={anime.score ? 'var(--color-accent)' : 'var(--color-text-muted)'}
              strokeWidth="6"
              fill="none"
              strokeLinecap="round"
              style={{
                strokeDasharray: circumference,
                strokeDashoffset: strokeDashoffset,
                transition: 'stroke-dashoffset 1s ease-out 0.5s',
              }}
            />
          </svg>
          {/* Score text */}
          <div className="flex flex-col items-center">
            <span className="text-2xl font-bold font-display" style={{ color: 'var(--color-text-primary)' }}>
              {anime.score ? anime.score.toFixed(2) : 'N/A'}
            </span>
            {anime.scored_by && (
              <span className="text-[0.65rem] text-[var(--color-text-secondary)]">
                {formatNumber(anime.scored_by)} users
              </span>
            )}
          </div>
        </div>
        <div className="text-xs font-bold uppercase tracking-widest text-[var(--color-text-muted)] mt-1">
          MAL Score
        </div>
      </div>

      {/* Rankings Grid */}
      <div className="flex-1 grid grid-cols-2 lg:grid-cols-4 gap-4 w-full">
        <div className="flex flex-col gap-1 p-3 rounded-xl bg-black/20 text-center">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">Ranked</span>
          <span className="text-lg font-bold text-[var(--color-text-primary)]">
            {anime.rank ? `#${anime.rank}` : 'N/A'}
          </span>
        </div>
        
        <div className="flex flex-col gap-1 p-3 rounded-xl bg-black/20 text-center">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">Popularity</span>
          <span className="text-lg font-bold text-[var(--color-text-primary)]">
            {anime.popularity ? `#${anime.popularity}` : 'N/A'}
          </span>
        </div>
        
        <div className="flex flex-col gap-1 p-3 rounded-xl bg-black/20 text-center">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">Members</span>
          <span className="text-lg font-bold text-[var(--color-text-primary)]">
            {formatNumber(anime.members)}
          </span>
        </div>
        
        <div className="flex flex-col gap-1 p-3 rounded-xl bg-black/20 text-center">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">Favorites</span>
          <span className="text-lg font-bold text-[var(--color-text-primary)]">
            {formatNumber(anime.favorites)}
          </span>
        </div>
      </div>

    </div>
  );
}
