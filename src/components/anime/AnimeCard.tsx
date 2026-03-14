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
  const widthClass = isLg ? 'w-44 sm:w-48 md:w-52' : 'w-36 sm:w-40 md:w-44';

  const imageUrl =
    anime.images.webp?.large_image_url ||
    anime.images.jpg?.large_image_url ||
    anime.images.webp?.image_url;

  return (
    <div
      className={`anime-card relative shrink-0 ${widthClass}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => navigate(`/anime/${anime.mal_id}`)}
    >
      {/* Rank badge */}
      {rank !== undefined && (
        <div className={`anime-card-rank ${rank <= 3 ? 'top3' : 'other'}`}>
          #{rank}
        </div>
      )}

      {/* Cover image */}
      <div className="relative w-full aspect-[2/3] overflow-hidden" style={{ background: 'var(--color-bg-surface)' }}>
        {!imgError && imageUrl ? (
          <img
            src={imageUrl}
            alt={anime.title}
            className="w-full h-full object-cover"
            style={{
              transform: isHovered ? 'scale(1.08)' : 'scale(1)',
              transition: 'transform 600ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
            loading="lazy"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--color-text-muted)" strokeWidth="1.5">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
          </div>
        )}

        {/* Airing badge */}
        {anime.airing && (
          <div className="anime-card-airing-badge">Live</div>
        )}

        {/* Gradient overlay */}
        <div className={`anime-card-img-overlay ${isHovered ? 'hovered' : ''}`} />

        {/* Bottom info */}
        <div className="absolute inset-x-0 bottom-0 p-3 flex flex-col gap-1.5">
          {/* Score & meta row — only on hover */}
          <div
            style={{
              opacity: isHovered ? 1 : 0,
              transform: isHovered ? 'translateY(0)' : 'translateY(6px)',
              transition: 'all 300ms cubic-bezier(0.16, 1, 0.3, 1)',
            }}
            className="flex items-center gap-2"
          >
            {anime.score && (
              <div className="flex items-center gap-1" style={{ color: 'var(--color-accent)' }}>
                <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
                <span className="text-[11px] font-bold">{anime.score.toFixed(1)}</span>
              </div>
            )}
            {anime.episodes && (
              <span className="text-[10px] font-medium" style={{ color: 'var(--color-text-muted)' }}>
                {anime.episodes} ep
              </span>
            )}
            {anime.year && (
              <span className="text-[10px] font-medium ml-auto" style={{ color: 'var(--color-text-muted)' }}>
                {anime.year}
              </span>
            )}
          </div>

          {/* Title — always visible */}
          <h3
            className={`font-semibold leading-tight ${isLg ? 'text-sm' : 'text-xs'}`}
            style={{
              color: isHovered ? 'var(--color-accent-light)' : 'var(--color-text-primary)',
              textShadow: '0 1px 8px rgba(0,0,0,1)',
              transition: 'color 250ms ease',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              fontFamily: 'var(--font-body)',
            }}
          >
            {anime.title_english || anime.title}
          </h3>
        </div>
      </div>
    </div>
  );
}

export function AnimeCardSkeleton({ size = 'md' }: { size?: 'md' | 'lg' }) {
  const isLg = size === 'lg';
  const widthClass = isLg ? 'w-44 sm:w-48 md:w-52' : 'w-36 sm:w-40 md:w-44';
  return (
    <div className={`shrink-0 rounded-xl overflow-hidden shimmer ${widthClass} aspect-[2/3]`} />
  );
}
