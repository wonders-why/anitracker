interface PageLoaderProps {
  message?: string;
  fullScreen?: boolean;
}

export function PageLoader({ message = 'Loading...', fullScreen = false }: PageLoaderProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center ${fullScreen ? 'fixed inset-0 z-50 bg-black/80 backdrop-blur-sm' : 'h-full w-full py-20'}`}
    >
      <div className="relative flex items-center justify-center">
        {/* Outer glowing ring */}
        <div
          className="absolute inset-0 rounded-full animate-pulse"
          style={{
            border: '2px solid transparent',
            borderTopColor: 'var(--color-accent-glow)',
            boxShadow: 'var(--shadow-glow)',
            transform: 'scale(1.2)',
          }}
        />

        {/* Inner spinning ring */}
        <div
          className="w-12 h-12 rounded-full border-t-2 border-r-2"
          style={{
            borderColor: 'var(--color-accent)',
            animation: 'spin 1s linear infinite',
          }}
        />

        {/* Center dot */}
        <div
          className="absolute w-2 h-2 rounded-full"
          style={{ background: 'var(--color-accent)' }}
        />
      </div>

      <p
        className="mt-6 text-sm font-medium tracking-widest uppercase animate-pulse"
        style={{
          fontFamily: 'var(--font-display)',
          color: 'var(--color-text-secondary)',
          letterSpacing: '0.2em',
        }}
      >
        {message}
      </p>
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
