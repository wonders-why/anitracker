import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import { AuthModal } from '@/components/auth/AuthModal';

interface NavbarProps {
  onMenuToggle: () => void;
}

export function Navbar({ onMenuToggle }: NavbarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { isConnected, malUsername, userProfile, disconnect } = useAuthStore();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      searchRef.current?.blur();
    }
  };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey && e.key === 'k') || (e.key === '/' && document.activeElement?.tagName !== 'INPUT')) {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key === 'Escape') searchRef.current?.blur();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <nav
      className="navbar flex items-center justify-between px-4 md:px-6 shrink-0 z-40"
      style={{ height: 'var(--navbar-height)' }}
    >
      {/* Left */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuToggle}
          className="md:hidden flex items-center justify-center w-9 h-9 rounded-lg transition-colors"
          style={{ color: 'var(--color-text-muted)' }}
          aria-label="Toggle sidebar"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>

        <div className="hidden md:flex items-center gap-2.5 cursor-pointer" onClick={() => navigate('/')}>
          <div
            className="sidebar-logo-icon w-8 h-8 rounded-lg flex items-center justify-center text-xs shrink-0"
          >
            A
          </div>
          <span
            className="text-sm font-semibold"
            style={{ fontFamily: 'var(--font-display)', letterSpacing: '0.1em', color: 'var(--color-text-primary)' }}
          >
            AniTracker
          </span>
        </div>
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="flex-1 max-w-xl mx-4 md:mx-8">
        <div className={`search-bar relative flex items-center ${searchFocused ? 'focused' : ''}`}>
          <svg
            className="ml-3.5 shrink-0 transition-colors duration-200"
            width="15" height="15" viewBox="0 0 24 24" fill="none"
            stroke={searchFocused ? 'var(--color-accent)' : 'var(--color-text-muted)'}
            strokeWidth="2.5" strokeLinecap="round"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>

          <input
            ref={searchRef}
            type="text"
            placeholder="Search anime..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            className="w-full bg-transparent px-3 py-2.5 text-sm outline-none"
            style={{ color: 'var(--color-text-primary)', fontFamily: 'var(--font-body)' }}
          />

          {!searchFocused && !searchQuery && (
            <div
              className="mr-3 px-1.5 py-0.5 rounded text-[10px] shrink-0 hidden sm:block"
              style={{
                background: 'rgba(255,255,255,0.04)',
                color: 'var(--color-text-muted)',
                border: '1px solid rgba(255,255,255,0.07)',
                letterSpacing: '0.04em',
              }}
            >
              Ctrl+K
            </div>
          )}
        </div>
      </form>

      {/* Right */}
      <div className="flex items-center gap-2">
        <button
          className="flex items-center justify-center w-9 h-9 rounded-lg transition-all"
          style={{ color: 'var(--color-text-muted)' }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.05)';
            (e.currentTarget as HTMLElement).style.color = 'var(--color-text-secondary)';
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLElement).style.background = 'transparent';
            (e.currentTarget as HTMLElement).style.color = 'var(--color-text-muted)';
          }}
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
        </button>

        {isConnected ? (
          <div className="relative group/user z-50">
            <button
              onClick={() => navigate('/profile')}
              className="flex items-center gap-2.5 rounded-xl px-3 py-1.5 transition-all"
              style={{
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.07)',
              }}
              onMouseEnter={e => {
                (e.currentTarget as HTMLElement).style.borderColor = 'rgba(232,184,75,0.25)';
                (e.currentTarget as HTMLElement).style.background = 'rgba(232,184,75,0.06)';
              }}
              onMouseLeave={e => {
                (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.07)';
                (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.04)';
              }}
            >
              {userProfile?.images?.jpg?.image_url ? (
                <img src={userProfile.images.jpg.image_url} alt={malUsername || 'User'} className="w-6 h-6 rounded-full object-cover ring-1 ring-white/10" />
              ) : (
                <div className="sidebar-logo-icon w-6 h-6 rounded-full flex items-center justify-center text-[10px]">
                  {malUsername?.charAt(0).toUpperCase()}
                </div>
              )}
              <span className="text-sm font-medium hidden sm:block" style={{ color: 'var(--color-text-primary)', fontFamily: 'var(--font-display)', letterSpacing: '0.04em', fontSize: '0.78rem' }}>
                {malUsername}
              </span>
            </button>
            <div
              className="absolute right-0 top-full mt-2 w-48 py-1.5 rounded-xl shadow-2xl opacity-0 translate-y-2 pointer-events-none group-hover/user:opacity-100 group-hover/user:translate-y-0 group-hover/user:pointer-events-auto transition-all"
              style={{ background: 'rgba(12,12,22,0.98)', border: '1px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(24px)' }}
            >
              <button
                onClick={disconnect}
                className="w-full px-4 py-2.5 text-xs font-semibold text-left uppercase tracking-wider transition-colors"
                style={{ color: 'var(--color-error)', letterSpacing: '0.06em' }}
                onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'rgba(224,85,85,0.08)'}
                onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}
              >
                Disconnect MAL
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setIsAuthOpen(true)}
            className="connect-btn flex items-center gap-2 rounded-xl px-4 py-2 text-xs uppercase tracking-wider"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
              <polyline points="10 17 15 12 10 7" />
              <line x1="15" y1="12" x2="3" y2="12" />
            </svg>
            <span className="hidden sm:inline">Connect MAL</span>
          </button>
        )}
      </div>

      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />
    </nav>
  );
}
