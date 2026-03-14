import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Anime } from '@/api/types';

interface AnimeCardProps {
  anime: Anime;
  size?: 'md' | 'lg';
  rank?: number;
}

export function AnimeCard({ anime, size = 'md', rank }: AnimeCardProps) {
  const navigate = useNavigate();
  const [isHovered, setIsHovered] = useState(false);
  const [imgError, setImgError] = useState(false);

  const isLg = size === 'lg';
  const widthClass = isLg ? 'w-48 sm:w-56 md:w-64' : 'w-36 sm:w-40 md:w-48';
  const aspectClass = 'aspect-[2/3]';

  const imageUrl =
    anime.images.webp?.large_image_url ||
    anime.images.jpg?.large_image_url ||
    anime.images.webp?.image_url;

  return (
    <div
      className={`relative group cursor-pointer shrink-0 rounded-xl overflow-hidden ${widthClass}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => navigate(`/anime/${anime.mal_id}`)}
      style={{
        background: 'var(--color-bg-elevated)',
        boxShadow: isHovered ? 'var(--shadow-xl), var(--shadow-glow)' : 'var(--shadow-md)',
        transform: isHovered ? 'translateY(-6px)' : 'translateY(0)',
        transition: 'transform var(--transition-spring), box-shadow var(--transition-spring)',
      }}
    >
      {/* Rank Badge (Top Anime layout) */}
      {rank !== undefined && (
        <div
          className="absolute top-2 left-2 z-20 flex items-center justify-center w-8 h-8 rounded-lg font-bold text-sm"
          style={{
            background: rank <= 3 
              ? 'linear-gradient(135deg, var(--color-accent), var(--color-secondary))'
              : 'var(--color-bg-surface)',
            color: rank <= 3 ? 'var(--color-bg-primary)' : 'var(--color-text-primary)',
            boxShadow: 'var(--shadow-sm)',
            border: rank <= 3 ? 'none' : '1px solid var(--color-border)',
          }}
        >
          #{rank}
        </div>
      )}

      {/* Cover Image Container */}
      <div className={`relative w-full ${aspectClass} overflow-hidden bg-zinc-900`}>
        {!imgError && imageUrl ? (
            <img
              src={imageUrl}
              alt={anime.title}
              className={`w-full h-full object-cover ${
                isHovered ? 'scale-110' : 'scale-100'
              }`}
              style={{
                transition: 'transform var(--transition-slow)',
              }}
              loading="lazy"
              onError={() => setImgError(true)}
            />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--color-text-muted)" strokeWidth="1.5">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
          </div>
        )}

        {/* Status Pill (Top Right) */}
        {anime.airing && (
          <div
            className="absolute top-2 right-2 z-20 px-2 py-1 rounded text-[0.65rem] font-bold tracking-wider uppercase backdrop-blur-md"
            style={{
              background: 'rgba(212, 168, 67, 0.9)',
              color: 'var(--color-bg-primary)',
            }}
          >
            Airing
          </div>
        )}

        {/* Hover Overlay Gradient */}
        <div
          className={`absolute inset-0 bg-gradient-to-t from-black/95 via-black/50 to-transparent ${
            isHovered ? 'opacity-100' : 'opacity-80'
          }`}
          style={{ transition: 'opacity var(--transition-base)' }}
        />

        {/* Content overlaid on image */}
        <div className="absolute inset-x-0 bottom-0 p-3 flex flex-col justify-end">
          {/* Metadata Row */}
          <div 
            className={`flex items-center gap-2 mb-1.5 ${
              isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
            }`}
            style={{ transition: 'all var(--transition-spring)' }}
          >
            {/* Score */}
            {anime.score ? (
              <div className="flex items-center gap-1 text-xs font-semibold" style={{ color: 'var(--color-accent)' }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
                {anime.score.toFixed(2)}
              </div>
            ) : null}

            {/* Episodes */}
            {anime.episodes ? (
              <div className="text-[0.65rem] font-medium" style={{ color: 'var(--color-text-muted)' }}>
                {anime.episodes} EPS
              </div>
            ) : (
              <div className="text-[0.65rem] font-medium" style={{ color: 'var(--color-text-muted)' }}>
                {anime.type}
              </div>
            )}
            
            {/* Year */}
            {anime.year && (
              <div className="text-[0.65rem] font-medium ml-auto" style={{ color: 'var(--color-text-muted)' }}>
                {anime.year}
              </div>
            )}
          </div>

          {/* Title */}
          <h3
            className={`font-semibold line-clamp-2 ${
              isLg ? 'text-sm md:text-base' : 'text-xs md:text-sm'
            }`}
            style={{
              color: isHovered ? 'var(--color-accent-light)' : 'var(--color-text-primary)',
              textShadow: '0 2px 8px rgba(0,0,0,0.9)',
              transition: 'color var(--transition-base)',
            }}
          >
            {anime.title_english || anime.title}
          </h3>
        </div>
      </div>
    </div>
  );
}

// Skeleton version of the card
export function AnimeCardSkeleton({ size = 'md' }: { size?: 'md' | 'lg' }) {
  const isLg = size === 'lg';
  const widthClass = isLg ? 'w-48 sm:w-56 md:w-64' : 'w-36 sm:w-40 md:w-48';
  const aspectClass = 'aspect-[2/3]';

  return (
    <div className={`shrink-0 rounded-xl overflow-hidden shimmer ${widthClass} ${aspectClass}`} />
  );
}
