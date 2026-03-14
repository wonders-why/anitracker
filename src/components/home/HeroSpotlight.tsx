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
      <div className="relative w-full h-[60vh] min-h-[500px] max-h-[800px] overflow-hidden bg-zinc-900">
        <Skeleton className="absolute inset-0 w-full h-full" />
      </div>
    );
  }

  // Use the largest available image for the hero background
  const bgImage = anime.trailer?.images?.maximum_image_url 
    || anime.images.webp?.large_image_url
    || anime.images.jpg?.large_image_url;

  return (
    <div className="relative w-full h-[60vh] min-h-[500px] max-h-[800px] overflow-hidden flex items-end pb-12 md:pb-24">
      {/* Background Image with blur & darkened overlay */}
      <div className="absolute inset-0 z-0 bg-zinc-900">
        {bgImage && (
          <img
            src={bgImage}
            alt="Hero Background"
            className={`w-full h-full object-cover transition-opacity duration-1000 ${
              imageLoaded ? 'opacity-40 blur-sm scale-105' : 'opacity-0'
            }`}
            onLoad={() => setImageLoaded(true)}
          />
        )}
        {/* Core Gradients for readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-bg-primary)] via-[var(--color-bg-primary)]/80 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[var(--color-bg-primary)] via-[var(--color-bg-primary)]/50 to-transparent opacity-90" />
      </div>

      {/* Content Container */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-4 md:px-8 mt-auto flex flex-col md:flex-row gap-8 items-end justify-between">
        
        {/* Left Side: Info */}
        <div className="max-w-2xl animate-slide-in-right">
          {/* Metadata Row */}
          <div className="flex flex-wrap items-center gap-3 mb-4 text-xs font-bold tracking-wider uppercase" style={{ color: 'var(--color-text-secondary)' }}>
            <span
              className="px-2.5 py-1 rounded"
              style={{ background: 'var(--color-accent)', color: 'var(--color-bg-primary)' }}
            >
              #1 Trending
            </span>
            
            {anime.score && (
              <span className="flex items-center gap-1" style={{ color: 'var(--color-accent-light)' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
                {anime.score} Score
              </span>
            )}
            
            {anime.year && (
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'currentColor' }} />
                {anime.season} {anime.year}
              </span>
            )}
            
            {anime.episodes && (
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'currentColor' }} />
                {anime.episodes} EPS
              </span>
            )}
          </div>

          {/* Title */}
          <h1
            className="text-4xl md:text-5xl lg:text-7xl mb-4 leading-tight drop-shadow-xl"
            style={{ fontFamily: 'var(--font-display)', color: 'var(--color-text-primary)' }}
          >
            {anime.title_english || anime.title}
          </h1>

          {/* Genres */}
          <div className="flex flex-wrap gap-2 mb-6">
            {anime.genres.slice(0, 4).map((g) => (
              <span
                key={g.mal_id}
                className="px-3 py-1 text-xs rounded-full border backdrop-blur-md transition-colors cursor-pointer"
                style={{
                  borderColor: 'var(--color-border)',
                  background: 'rgba(255, 255, 255, 0.03)',
                  color: 'var(--color-text-primary)',
                }}
                onClick={() => navigate(`/search?genre=${g.mal_id}`)}
              >
                {g.name}
              </span>
            ))}
          </div>

          {/* Synopsis (truncated) */}
          <p
            className="text-sm md:text-base leading-relaxed mb-8 line-clamp-3 md:line-clamp-4 max-w-xl text-shadow"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            {anime.synopsis}
          </p>

          {/* Actions */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(`/anime/${anime.mal_id}`)}
              className="flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl font-bold transition-all group"
              style={{
                background: 'linear-gradient(135deg, var(--color-accent), var(--color-accent-dark))',
                color: 'var(--color-bg-primary)',
                boxShadow: 'var(--shadow-glow)',
                transition: 'all var(--transition-spring)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px) scale(1.02)';
                e.currentTarget.style.boxShadow = '0 0 32px rgba(212, 168, 67, 0.4)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0) scale(1)';
                e.currentTarget.style.boxShadow = 'var(--shadow-glow)';
              }}
            >
              <svg 
                className="transition-transform group-hover:translate-x-1"
                width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"
                style={{ transition: 'transform var(--transition-base)' }}
              >
                <circle cx="12" cy="12" r="10"/>
                <polygon points="10 8 16 12 10 16 10 8"/>
              </svg>
              View Details
            </button>

            <button
              className="flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-semibold transition-all glass-heavy hover:bg-white/10"
              style={{ color: 'var(--color-text-primary)' }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>
              </svg>
              Add to List
            </button>
          </div>
        </div>

        {/* Right Side: Floating Cover (Desktop only) */}
        <div className="hidden lg:block shrink-0 animate-fade-in-up stagger-3">
          <div
            className="w-56 aspect-[2/3] rounded-2xl overflow-hidden glass p-2 transform transition-all cursor-pointer"
            style={{ 
              boxShadow: 'var(--shadow-xl)',
              transform: 'rotate(2deg)',
              transition: 'transform var(--transition-spring), box-shadow var(--transition-spring)'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'rotate(0deg) translateY(-8px)';
              e.currentTarget.style.boxShadow = 'var(--shadow-xl), var(--shadow-glow)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'rotate(2deg) translateY(0)';
              e.currentTarget.style.boxShadow = 'var(--shadow-xl)';
            }}
            onClick={() => navigate(`/anime/${anime.mal_id}`)}
          >
            <img
              src={anime.images.webp?.large_image_url || anime.images.jpg?.large_image_url}
              alt="Cover Art"
              className="w-full h-full object-cover rounded-xl shadow-inner"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
