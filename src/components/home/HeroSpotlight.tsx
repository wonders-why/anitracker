import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Anime } from '@/api/types';
import { Skeleton } from '@/components/ui/Skeleton';

interface HeroSpotlightProps {
  anime: Anime | null;
  isLoading: boolean;
}

export function HeroSpotlight({ anime, isLoading }: HeroSpotlightProps) {
  const navigate = useNavigate();
  const [imageLoaded, setImageLoaded] = useState(false);

  if (isLoading || !anime) {
    return (
      <div className="relative w-full overflow-hidden bg-[var(--color-bg-secondary)]" style={{ height: 'min(72vh, 820px)', minHeight: '520px' }}>
        <Skeleton className="absolute inset-0 w-full h-full rounded-none" />
      </div>
    );
  }

  const bgImage = anime.trailer?.images?.maximum_image_url
    || anime.images.webp?.large_image_url
    || anime.images.jpg?.large_image_url;

  return (
    <div
      className="relative w-full overflow-hidden flex items-end"
      style={{ height: 'min(72vh, 820px)', minHeight: '520px', paddingBottom: '4rem' }}
    >
      {/* Background */}
      <div className="absolute inset-0 overflow-hidden" style={{ background: 'var(--color-bg-secondary)' }}>
        {bgImage && (
          <img
            src={bgImage}
            alt=""
            className="hero-bg-image"
            style={{ opacity: imageLoaded ? 0.35 : 0 }}
            onLoad={() => setImageLoaded(true)}
            aria-hidden="true"
          />
        )}
        <div className="hero-overlay-gradient" />
        {/* Subtle vignette sides */}
        <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at center, transparent 40%, rgba(6,6,10,0.5) 100%)' }} />
      </div>

      {/* Content */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 md:px-10 flex flex-col lg:flex-row gap-10 items-end justify-between">

        {/* Left text block */}
        <div className="max-w-2xl animate-slide-in-left">

          {/* Meta row */}
          <div className="flex flex-wrap items-center gap-2.5 mb-5">
            <span
              className="px-3 py-1 rounded text-[10px] font-black uppercase tracking-widest"
              style={{ background: 'var(--color-accent)', color: '#06060a', letterSpacing: '0.12em' }}
            >
              #1 Trending
            </span>
            {anime.score && (
              <span className="flex items-center gap-1.5 text-xs font-bold" style={{ color: 'var(--color-accent-light)' }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
                {anime.score} Score
              </span>
            )}
            {anime.season && anime.year && (
              <span className="text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-muted)' }}>
                · {anime.season} {anime.year}
              </span>
            )}
            {anime.episodes && (
              <span className="text-xs font-medium uppercase tracking-wider" style={{ color: 'var(--color-text-muted)' }}>
                · {anime.episodes} eps
              </span>
            )}
          </div>

          {/* Title */}
          <h1 className="hero-title text-4xl sm:text-5xl md:text-6xl lg:text-7xl mb-5 animate-fade-in-up stagger-1">
            {anime.title_english || anime.title}
          </h1>

          {/* Genre tags */}
          <div className="flex flex-wrap gap-2 mb-6 animate-fade-in-up stagger-2">
            {anime.genres.slice(0, 4).map(g => (
              <span
                key={g.mal_id}
                className="hero-genre-tag"
                onClick={() => navigate(`/search?genre=${g.mal_id}`)}
              >
                {g.name}
              </span>
            ))}
          </div>

          {/* Synopsis */}
          <p
            className="text-sm md:text-base leading-relaxed mb-8 max-w-xl animate-fade-in-up stagger-3"
            style={{
              color: 'var(--color-text-secondary)',
              display: '-webkit-box',
              WebkitLineClamp: 3,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {anime.synopsis}
          </p>

          {/* CTAs */}
          <div className="flex items-center gap-3 animate-fade-in-up stagger-4">
            <button
              onClick={() => navigate(`/anime/${anime.mal_id}`)}
              className="hero-cta-primary"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <circle cx="12" cy="12" r="10" />
                <polygon points="10 8 16 12 10 16 10 8" />
              </svg>
              View Details
            </button>
            <button className="hero-cta-secondary">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
              </svg>
              Add to List
            </button>
          </div>
        </div>

        {/* Right: floating cover art */}
        <div className="hidden lg:block shrink-0 animate-fade-in-up stagger-3 mb-4">
          <div
            className="hero-cover-card"
            style={{ width: '200px' }}
            onClick={() => navigate(`/anime/${anime.mal_id}`)}
          >
            <img
              src={anime.images.webp?.large_image_url || anime.images.jpg?.large_image_url}
              alt="Cover Art"
              className="w-full aspect-[2/3] object-cover rounded-xl"
              style={{ display: 'block' }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
