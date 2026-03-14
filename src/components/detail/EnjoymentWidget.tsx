import { useMemo } from 'react';
import type { Anime } from '@/api/types';
import { scoreCandidate } from '@/algorithms/scoreCandidate';
import { useRecommendationStore } from '@/stores/recommendationStore';
import { useAuthStore } from '@/stores/authStore';

interface EnjoymentWidgetProps {
  anime: Anime;
}

export function EnjoymentWidget({ anime }: EnjoymentWidgetProps) {
  const { isConnected } = useAuthStore();
  const { profile, isComputing } = useRecommendationStore();

  const prediction = useMemo(() => {
    if (!profile || !anime) return null;
    return scoreCandidate(anime, profile);
  }, [anime, profile]);

  if (!isConnected) {
    return (
      <div className="glass-heavy rounded-2xl p-6 border border-[var(--color-border)] mt-8 text-center flex flex-col items-center">
        <div className="w-12 h-12 rounded-full bg-[var(--color-bg-surface)] flex items-center justify-center mb-3">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--color-text-secondary)' }}>
            <circle cx="12" cy="12" r="10" />
            <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
            <line x1="12" y1="17" x2="12.01" y2="17" />
          </svg>
        </div>
        <h4 className="font-bold text-[var(--color-text-primary)]">Will you like this?</h4>
        <p className="text-sm mt-2 text-[var(--color-text-secondary)]">
          Connect your MAL account to get personalized enjoyment predictions powered by your watch history.
        </p>
      </div>
    );
  }

  if (isComputing) {
    return (
      <div className="glass-heavy rounded-2xl p-6 border border-[var(--color-border)] mt-8 shimmer h-32" />
    );
  }

  // Determine phrasing and color based on score
  let matchColor = 'var(--color-text-secondary)';
  let matchText = 'Not enough data';
  let matchBg = 'var(--color-bg-surface)';

  const score = prediction?.recommendationScore || 0;

  if (score >= 80) {
    matchColor = 'var(--color-success)';
    matchText = 'Highly Recommended';
    matchBg = 'rgba(16, 185, 129, 0.1)';
  } else if (score >= 60) {
    matchColor = 'var(--color-accent)';
    matchText = 'Good Match';
    matchBg = 'rgba(212, 168, 67, 0.1)'; 
  } else if (score >= 40) {
    matchColor = 'var(--color-text-primary)';
    matchText = 'Average Match';
    matchBg = 'var(--color-bg-surface)';
  } else if (score > 0) {
    matchColor = 'var(--color-error)';
    matchText = 'Low Match';
    matchBg = 'rgba(239, 68, 68, 0.1)';
  }

  return (
    <div className="glass-heavy rounded-2xl p-6 border border-[var(--color-border)] mt-8 relative overflow-hidden group">
      
      {/* Background Glow */}
      <div 
        className="absolute inset-0 opacity-10 transition-opacity group-hover:opacity-20 pointer-events-none"
        style={{ background: `radial-gradient(circle at right top, ${matchColor}, transparent)` }}
      />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
        
        {/* Left Side: Score & Text */}
        <div className="flex items-center gap-4">
          <div 
            className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-inner"
            style={{ background: matchBg, color: matchColor, border: `1px solid ${matchColor}` }}
          >
            <span className="text-2xl font-bold font-display tracking-wider">
              {score > 0 ? `${score}%` : '?'}
            </span>
          </div>
          <div>
            <h4 className="font-bold text-[var(--color-text-primary)] text-lg">
              {matchText}
            </h4>
            <p className="text-xs text-[var(--color-text-secondary)] mt-0.5">
              Based on your completed anime list
            </p>
          </div>
        </div>

        {/* Right Side: Data Breakdown Bars */}
        {score > 0 && prediction?.scoreBreakdown && (
          <div className="flex-1 w-full max-w-sm flex flex-col gap-2">
            
            <ScoreBar label="Genre Match" val={prediction.scoreBreakdown.genreScore} />
            <ScoreBar label="Popularity" val={prediction.scoreBreakdown.popularityScore} />
            
            {(prediction.scoreBreakdown.studioScore > 0 || prediction.scoreBreakdown.noveltyBonus > 0) && (
              <ScoreBar 
                label={prediction.scoreBreakdown.noveltyBonus > 0 ? "Hidden Gem Bonus" : "Studio Match"} 
                val={Math.max(prediction.scoreBreakdown.studioScore, prediction.scoreBreakdown.noveltyBonus)} 
                color="var(--color-accent)" 
              />
            )}
            
          </div>
        )}

      </div>
    </div>
  );
}

// Subcomponent for stat bars
function ScoreBar({ label, val, color = 'var(--color-text-primary)' }: { label: string; val: number; color?: string }) {
  return (
    <div className="flex items-center gap-3 text-xs">
      <span className="w-24 shrink-0 text-right opacity-80 uppercase tracking-wider text-[10px] font-bold">
        {label}
      </span>
      <div className="flex-1 h-1.5 bg-[var(--color-bg-surface)] rounded-full overflow-hidden shadow-inner">
        <div 
          className="h-full rounded-full transition-all duration-1000 ease-out"
          style={{ width: `${val}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}
