import { useState } from 'react';
import type { Anime } from '@/api/types';

interface SynopsisSectionProps {
  anime: Anime;
}

export function SynopsisSection({ anime }: SynopsisSectionProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!anime.synopsis) return null;

  const isLong = anime.synopsis.length > 300;
  const displaySynopsis = isExpanded ? anime.synopsis : `${anime.synopsis.slice(0, 300)}...`;

  return (
    <div className="glass-heavy rounded-2xl p-6 h-full border border-[var(--color-border)]">
      <h3 className="text-lg font-bold mb-4" style={{ fontFamily: 'var(--font-display)', color: 'var(--color-text-primary)' }}>
        Synopsis
      </h3>
      
      <p 
        className="text-sm leading-relaxed mb-4 whitespace-pre-wrap" 
        style={{ color: 'var(--color-text-secondary)' }}
      >
        {isLong && !isExpanded ? displaySynopsis : anime.synopsis}
      </p>

      {isLong && (
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="text-sm font-semibold hover:underline"
          style={{ color: 'var(--color-accent)' }}
        >
          {isExpanded ? 'Read Less' : 'Read More'}
        </button>
      )}

      {/* Background (if available) */}
      {anime.background && (
        <div className="mt-6 pt-4 border-t" style={{ borderColor: 'var(--color-border-light)' }}>
          <h4 className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--color-text-muted)' }}>
            Background Info
          </h4>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
            {anime.background}
          </p>
        </div>
      )}
    </div>
  );
}
