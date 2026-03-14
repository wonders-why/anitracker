import { useState, useEffect } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { useUserListStore } from '@/stores/userListStore';
import type { Anime, UserAnimeStatus } from '@/api/types';

interface UserActionPanelProps {
  anime: Anime;
}

export function UserActionPanel({ anime }: UserActionPanelProps) {
  const { isConnected } = useAuthStore();
  const { getById, addItem, updateItemStatus, updateItemScore, updateEpisodesWatched } = useUserListStore();
  
  const existingItem = getById(anime.mal_id);
  const [isUpdating, setIsUpdating] = useState(false);

  // Local state for optimistic UI updates
  const [status, setStatus] = useState<UserAnimeStatus | ''>(existingItem?.status || '');
  const [score, setScore] = useState<number>(existingItem?.score || 0);
  const [episodes, setEpisodes] = useState<number>(existingItem?.episodesWatched || 0);

  // Sync local state if store changes externally
  useEffect(() => {
    if (existingItem) {
      setStatus(existingItem.status);
      setScore(existingItem.score);
      setEpisodes(existingItem.episodesWatched);
    }
  }, [existingItem?.status, existingItem?.score, existingItem?.episodesWatched]);

  if (!isConnected) {
    return (
      <div className="glass-heavy rounded-2xl p-6 border border-[var(--color-border-accent)] flex flex-col items-center justify-center text-center">
        <h4 className="font-bold mb-2">Track Your Progress</h4>
        <p className="text-sm mb-4 text-[var(--color-text-secondary)]">
          Connect your MAL account to rate, track episodes, and get predictions.
        </p>
        <button className="w-full py-2.5 rounded-lg text-sm font-semibold transition-all bg-[var(--color-bg-elevated)] hover:bg-[var(--color-bg-hover)] text-[var(--color-accent)] border border-[var(--color-border)]">
          Connect MAL
        </button>
      </div>
    );
  }

  const handleStatusChange = (newStatus: UserAnimeStatus) => {
    setStatus(newStatus);
    setIsUpdating(true);
    
    if (!existingItem) {
      // Create new dummy item (in a real app, we'd make a MAL API PUT request here)
      addItem({
        mal_id: anime.mal_id,
        title: anime.title,
        titleEnglish: anime.title_english,
        imageUrl: anime.images.webp?.image_url || anime.images.jpg?.image_url || '',
        type: anime.type,
        episodes: anime.episodes,
        episodesWatched: episodes,
        score: score,
        status: newStatus,
        airing: anime.airing,
        genres: anime.genres.map(g => g.name),
        studios: anime.studios.map(s => s.name),
        source: anime.source,
        season: anime.season,
        year: anime.year,
        startedAt: null,
        finishedAt: null,
      });
    } else {
      updateItemStatus(anime.mal_id, newStatus);
    }
    
    // Auto-reset UI state
    setTimeout(() => setIsUpdating(false), 500);
  };

  const handleScoreChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value, 10);
    setScore(val);
    if (existingItem) updateItemScore(anime.mal_id, val);
  };

  const handleEpisodesChange = (delta: number) => {
    const newVal = Math.max(0, Math.min(episodes + delta, anime.episodes || 9999));
    setEpisodes(newVal);
    if (existingItem) updateEpisodesWatched(anime.mal_id, newVal);
  };

  return (
    <div className="glass-heavy rounded-2xl p-6 border transition-all duration-300 relative overflow-hidden" 
         style={{ borderColor: status ? 'var(--color-border-accent)' : 'var(--color-border)' }}>
      
      {/* Background glow indicating status */}
      {status && (
        <div className="absolute inset-0 bg-gradient-to-br from-[var(--color-accent-glow)] to-transparent opacity-20 pointer-events-none" />
      )}

      <h3 className="text-lg font-bold mb-4 relative z-10" style={{ fontFamily: 'var(--font-display)', color: 'var(--color-text-primary)' }}>
        Your List
      </h3>

      <div className="flex flex-col gap-4 relative z-10">
        {/* Status Dropdown */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">Status</label>
          <select 
            value={status}
            onChange={(e) => handleStatusChange(e.target.value as UserAnimeStatus)}
            className="w-full bg-[var(--color-bg-elevated)] text-[var(--color-text-primary)] border border-[var(--color-border)] rounded-lg px-3 py-2 outline-none text-sm transition-colors focus:border-[var(--color-accent)]"
            disabled={isUpdating}
          >
            <option value="" disabled>Add to list...</option>
            <option value="watching">Watching</option>
            <option value="completed">Completed</option>
            <option value="on_hold">On Hold</option>
            <option value="dropped">Dropped</option>
            <option value="plan_to_watch">Plan to Watch</option>
          </select>
        </div>

        {/* Score Slider */}
        <div className="flex flex-col gap-1.5">
          <div className="flex justify-between items-end">
            <label className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">Your Score</label>
            <span className="text-lg font-bold text-[var(--color-accent)]">{score || '-'}</span>
          </div>
          <input 
            type="range" 
            min="0" max="10" 
            value={score}
            onChange={handleScoreChange}
            className="w-full accent-[var(--color-accent)] h-1.5 bg-[var(--color-bg-hover)] rounded-lg appearance-none cursor-pointer"
            disabled={!status}
          />
          <div className="flex justify-between text-[0.65rem] text-[var(--color-text-muted)] px-1">
            <span>0</span>
            <span>5</span>
            <span>10</span>
          </div>
        </div>

        {/* Episodes Tracker */}
        <div className="flex flex-col gap-1.5">
          <label className="text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">Episodes Watched</label>
          <div className="flex items-center gap-3 bg-[var(--color-bg-elevated)] p-1 rounded-lg border border-[var(--color-border)]">
            <button 
              onClick={() => handleEpisodesChange(-1)}
              disabled={!status || episodes <= 0}
              className="w-8 h-8 flex items-center justify-center rounded bg-[var(--color-bg-surface)] text-[var(--color-text-secondary)] hover:text-white hover:bg-[var(--color-bg-hover)] disabled:opacity-50 transition-colors"
            >
              -
            </button>
            <div className="flex-1 text-center font-mono font-medium text-sm">
              <span className="text-[var(--color-text-primary)]">{episodes}</span>
              <span className="text-[var(--color-text-muted)]"> / {anime.episodes || '?'}</span>
            </div>
            <button 
              onClick={() => handleEpisodesChange(1)}
              disabled={!status || (anime.episodes !== null && episodes >= anime.episodes)}
              className="w-8 h-8 flex items-center justify-center rounded bg-[var(--color-bg-surface)] text-[var(--color-text-secondary)] hover:text-white hover:bg-[var(--color-bg-hover)] disabled:opacity-50 transition-colors"
            >
              +
            </button>
          </div>
        </div>
        
        {/* Fake Save Indicator */}
        <div className={`text-xs text-center transition-opacity duration-300 ${isUpdating ? 'opacity-100' : 'opacity-0'} text-[var(--color-success)]`}>
          Saved to your list
        </div>
      </div>
    </div>
  );
}
