import { useLocation, useNavigate } from 'react-router-dom';

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

const navItems = [
  {
    path: '/',
    label: 'Home',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
  },
  {
    path: '/search',
    label: 'Search',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <circle cx="11" cy="11" r="8" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>
    ),
  },
  {
    path: '/list',
    label: 'My List',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
      </svg>
    ),
  },
  {
    path: '/history',
    label: 'History',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    ),
  },
  {
    path: '/profile',
    label: 'Profile',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
  },
];

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <aside
      className={`
        fixed md:relative z-40 h-full flex flex-col shrink-0 sidebar
        transition-all duration-300 ease-in-out
        ${collapsed ? '-translate-x-full md:translate-x-0' : 'translate-x-0'}
      `}
      style={{ width: collapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-width)' }}
    >
      {/* Logo */}
      <div
        className="sidebar-logo-area flex items-center shrink-0 px-4"
        style={{ height: 'var(--navbar-height)' }}
      >
        <div
          className="flex items-center gap-3 cursor-pointer"
          onClick={() => navigate('/')}
        >
          <div className="sidebar-logo-icon w-9 h-9 rounded-xl flex items-center justify-center text-sm shrink-0">
            A
          </div>
          {!collapsed && (
            <span
              className="text-base font-semibold tracking-widest animate-fade-in"
              style={{ fontFamily: 'var(--font-display)', color: 'var(--color-text-primary)', letterSpacing: '0.12em' }}
            >
              AniTracker
            </span>
          )}
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-5 px-3 flex flex-col gap-0.5 overflow-hidden">
        {navItems.map((item) => {
          const active = isActive(item.path);
          return (
            <button
              key={item.path}
              onClick={() => {
                navigate(item.path);
                if (window.innerWidth < 768) onToggle();
              }}
              className={`sidebar-nav-item flex items-center gap-3 px-3 py-2.5 w-full group ${active ? 'active' : ''} ${collapsed ? 'justify-center' : ''}`}
              aria-label={item.label}
            >
              <span className="shrink-0 transition-transform group-hover:scale-110 duration-200">
                {item.icon}
              </span>

              {!collapsed && (
                <span
                  className="text-sm font-medium tracking-wide"
                  style={{ fontFamily: 'var(--font-body)' }}
                >
                  {item.label}
                </span>
              )}

              {collapsed && (
                <div
                  className="absolute left-full ml-3 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap
                    opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 pointer-events-none z-50"
                  style={{
                    background: 'rgba(18, 18, 30, 0.97)',
                    color: 'var(--color-text-primary)',
                    border: '1px solid rgba(255,255,255,0.1)',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.7)',
                    letterSpacing: '0.04em',
                    fontFamily: 'var(--font-display)',
                  }}
                >
                  {item.label}
                </div>
              )}
            </button>
          );
        })}
      </nav>

      {/* Collapse toggle */}
      <div className="hidden md:block p-3" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
        <button
          onClick={onToggle}
          className="flex items-center justify-center w-full py-2 rounded-lg transition-all"
          style={{ color: 'var(--color-text-muted)' }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.04)';
            (e.currentTarget as HTMLElement).style.color = 'var(--color-text-secondary)';
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLElement).style.background = 'transparent';
            (e.currentTarget as HTMLElement).style.color = 'var(--color-text-muted)';
          }}
        >
          <svg
            width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
            style={{ transform: collapsed ? 'rotate(180deg)' : 'none', transition: 'transform 0.3s ease' }}
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
      </div>
    </aside>
  );
}
