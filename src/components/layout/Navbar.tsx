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

  // Keyboard shortcut: Ctrl+K or / to focus search
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey && e.key === 'k') || (e.key === '/' && document.activeElement?.tagName !== 'INPUT')) {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key === 'Escape') {
        searchRef.current?.blur();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <nav
      className="glass-heavy flex items-center justify-between px-4 md:px-6 shrink-0 z-40"
      style={{
        height: 'var(--navbar-height)',
        borderBottom: '1px solid var(--color-border)',
      }}
    >
      {/* Left: Menu button (mobile) + Logo */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuToggle}
          className="flex items-center justify-center w-9 h-9 rounded-lg md:hidden"
          style={{ color: 'var(--color-text-secondary)' }}
          aria-label="Toggle sidebar"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>

        <div
          className="hidden md:flex items-center gap-2 cursor-pointer"
          onClick={() => navigate('/')}
        >
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold"
            style={{
              background: 'linear-gradient(135deg, var(--color-accent), var(--color-accent-dark))',
              color: 'var(--color-bg-primary)',
              fontFamily: 'var(--font-display)',
            }}
          >
            A
          </div>
          <span
            className="text-lg font-semibold tracking-wide"
            style={{
              fontFamily: 'var(--font-display)',
              color: 'var(--color-text-primary)',
            }}
          >
            AniTracker
          </span>
        </div>
      </div>

      {/* Center: Search bar */}
      <form
        onSubmit={handleSearch}
        className="flex-1 max-w-xl mx-4 md:mx-8"
      >
        <div
          className="relative flex items-center rounded-xl transition-all"
          style={{
            background: searchFocused ? 'var(--color-bg-elevated)' : 'var(--color-bg-surface)',
            border: searchFocused ? '1px solid var(--color-border-accent)' : '1px solid var(--color-border)',
            boxShadow: searchFocused ? 'var(--shadow-glow)' : 'none',
            transition: 'var(--transition-base)',
          }}
        >
          <svg
            className="ml-3 shrink-0"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke={searchFocused ? 'var(--color-accent)' : 'var(--color-text-muted)'}
            strokeWidth="2"
            strokeLinecap="round"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            ref={searchRef}
            type="text"
            placeholder="Search anime..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => setSearchFocused(false)}
            className="w-full bg-transparent px-3 py-2.5 text-sm outline-none"
            style={{
              color: 'var(--color-text-primary)',
              fontFamily: 'var(--font-body)',
            }}
          />
          {!searchFocused && !searchQuery && (
            <div
              className="mr-3 px-1.5 py-0.5 rounded text-xs shrink-0 hidden sm:block"
              style={{
                background: 'var(--color-bg-hover)',
                color: 'var(--color-text-muted)',
                border: '1px solid var(--color-border)',
                fontSize: '0.65rem',
              }}
            >
              Ctrl+K
            </div>
          )}
        </div>
      </form>

      {/* Right: User / Connect */}
      <div className="flex items-center gap-3">
        {/* Notification bell */}
        <button
          className="relative flex items-center justify-center w-9 h-9 rounded-lg transition-colors"
          style={{ color: 'var(--color-text-secondary)' }}
          aria-label="Notifications"
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'var(--color-bg-hover)';
            e.currentTarget.style.color = 'var(--color-text-primary)';
          }
          }
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'transparent';
            e.currentTarget.style.color = 'var(--color-text-secondary)';
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
        </button>

        {/* User avatar or Connect button */}
        {isConnected ? (
          <div className="relative group/user z-50">
            <button
              onClick={() => navigate('/profile')}
              className="flex items-center gap-2 rounded-xl px-3 py-1.5 transition-all"
              style={{
                background: 'var(--color-bg-surface)',
                border: '1px solid var(--color-border)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--color-border-accent)';
                e.currentTarget.style.background = 'var(--color-bg-elevated)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--color-border)';
                e.currentTarget.style.background = 'var(--color-bg-surface)';
              }}
            >
              {userProfile?.images?.jpg?.image_url ? (
                <img
                  src={userProfile.images.jpg.image_url}
                  alt={malUsername || 'User'}
                  className="w-6 h-6 rounded-full object-cover"
                />
              ) : (
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                  style={{
                    background: 'linear-gradient(135deg, var(--color-accent), var(--color-secondary))',
                    color: 'var(--color-bg-primary)',
                  }}
                >
                  {malUsername?.charAt(0).toUpperCase()}
                </div>
              )}
              <span
                className="text-sm font-medium hidden sm:block"
                style={{ color: 'var(--color-text-primary)' }}
              >
                {malUsername}
              </span>
            </button>
            <div className="absolute right-0 top-full mt-2 w-48 py-2 bg-[var(--color-bg-elevated)] border border-[var(--color-border-light)] rounded-xl shadow-2xl opacity-0 translate-y-2 pointer-events-none group-hover/user:opacity-100 group-hover/user:translate-y-0 group-hover/user:pointer-events-auto transition-all flex flex-col items-center">
               <button 
                 onClick={disconnect}
                 className="w-full px-4 py-2 text-sm text-[var(--color-error)] hover:bg-[var(--color-border)] transition-colors text-left font-bold"
               >
                 Disconnect MAL
               </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setIsAuthOpen(true)}
            className="flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all"
            style={{
              background: 'linear-gradient(135deg, var(--color-accent), var(--color-accent-dark))',
              color: 'var(--color-bg-primary)',
              boxShadow: 'var(--shadow-glow)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-1px)';
              e.currentTarget.style.boxShadow = '0 0 30px rgba(212, 168, 67, 0.25)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'var(--shadow-glow)';
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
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
