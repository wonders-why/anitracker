import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { UserAnimeItem } from '@/api/types';
import { useUserListStore } from '@/stores/userListStore';

interface ListItemCardProps {
  item: UserAnimeItem;
}

export function ListItemCard({ item }: ListItemCardProps) {
  const navigate = useNavigate();
  const { updateItemScore, updateEpisodesWatched, removeItem } = useUserListStore();
  const [isHovered, setIsHovered] = useState(false);

  const progress = item.episodes 
    ? Math.min((item.episodesWatched / item.episodes) * 100, 100) 
    : 0;

  return (
    <div 
      className="relative flex items-center gap-4 p-3 rounded-xl transition-all duration-300 glass border"
      style={{
        borderColor: isHovered ? 'var(--color-border-accent)' : 'var(--color-border)',
        transform: isHovered ? 'translateX(4px)' : 'translateX(0)',
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Background Progress Bar (if watching) */}
      {item.status === 'watching' && (
        <div 
          className="absolute inset-y-0 left-0 bg-[var(--color-accent)]/10 rounded-xl transition-all duration-500 ease-out z-0 pointer-events-none"
          style={{ width: `${progress}%` }}
        />
      )}

      {/* Cover Image */}
      <div 
        className="w-16 h-24 shrink-0 rounded-lg overflow-hidden cursor-pointer relative z-10 shadow-md"
        onClick={() => navigate(`/anime/${item.mal_id}`)}
      >
        <img 
          src={item.imageUrl} 
          alt={item.title} 
          className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
        />
      </div>

      {/* Core Info */}
      <div className="flex-1 min-w-0 py-1 relative z-10">
        <h3 
          className="font-bold text-sm md:text-base line-clamp-1 cursor-pointer hover:text-[var(--color-accent)] transition-colors"
          style={{ color: 'var(--color-text-primary)' }}
          onClick={() => navigate(`/anime/${item.mal_id}`)}
          title={item.titleEnglish || item.title}
        >
          {item.titleEnglish || item.title}
        </h3>
        
        <div className="flex items-center gap-2 mt-1 text-xs text-[var(--color-text-secondary)]">
          <span className="uppercase tracking-wider font-semibold">{item.type}</span>
          <span>•</span>
          <span>{item.season} {item.year}</span>
        </div>

        {/* Genres (Desktop Only) */}
        <div className="hidden md:flex flex-wrap gap-1.5 mt-2">
          {item.genres.slice(0, 3).map(g => (
            <span key={g} className="px-2 py-0.5 rounded text-[10px] font-medium bg-black/30 border border-white/5 text-[var(--color-text-muted)]">
              {g}
            </span>
          ))}
        </div>
      </div>

      {/* Interactive Controls */}
      <div className="flex items-center gap-4 md:gap-8 shrink-0 relative z-10 px-2">
        
        {/* Score Control */}
        <div className="flex flex-col items-center gap-1">
          <span className="text-[10px] uppercase tracking-wider font-bold text-[var(--color-text-muted)]">Score</span>
          <select 
            value={item.score}
            onChange={(e) => updateItemScore(item.mal_id, parseInt(e.target.value, 10))}
            className="bg-transparent text-sm font-bold outline-none cursor-pointer hover:text-[var(--color-accent)] transition-colors appearance-none text-center"
            style={{ color: item.score > 0 ? 'var(--color-text-primary)' : 'var(--color-text-muted)' }}
          >
            <option value="0">-</option>
            {[1,2,3,4,5,6,7,8,9,10].map(n => (
              <option key={n} value={n} className="bg-zinc-900 text-white">{n}</option>
            ))}
          </select>
        </div>

        {/* Progress Control */}
        <div className="flex flex-col items-center gap-1 min-w-[4rem]">
          <span className="text-[10px] uppercase tracking-wider font-bold text-[var(--color-text-muted)]">Progress</span>
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-bold text-[var(--color-text-primary)]">
              {item.episodesWatched}
            </span>
            <span className="text-xs text-[var(--color-text-muted)]">
              / {item.episodes || '?'}
            </span>
            
            {/* Quick Increment (only show on hover if not completed) */}
            <button
              onClick={() => updateEpisodesWatched(item.mal_id, item.episodesWatched + 1)}
              disabled={item.episodes !== null && item.episodesWatched >= item.episodes}
              className={`w-6 h-6 rounded flex items-center justify-center bg-[var(--color-accent)] text-[var(--color-bg-primary)] hover:brightness-110 transition-all shadow-sm ${
                isHovered && item.status !== 'completed' ? 'opacity-100 scale-100' : 'opacity-0 scale-90 pointer-events-none'
              }`}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
            </button>
          </div>
        </div>
        
        {/* Delete Quick Action */}
        <button
          onClick={() => removeItem(item.mal_id)}
          className={`w-8 h-8 flex items-center justify-center rounded-lg text-[var(--color-error)] hover:bg-[var(--color-error)] hover:bg-opacity-10 transition-all ${
            isHovered ? 'opacity-100' : 'opacity-0 pointer-events-none'
          }`}
          title="Remove from list"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="3 6 5 6 21 6" />
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
          </svg>
        </button>

      </div>
    </div>
  );
}
