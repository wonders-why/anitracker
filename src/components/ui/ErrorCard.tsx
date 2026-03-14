interface ErrorCardProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  className?: string;
}

export function ErrorCard({ title = 'Something went wrong', message, onRetry, className = '' }: ErrorCardProps) {
  return (
    <div
      className={`glass rounded-xl p-6 border-l-4 border-l-red-500/50 flex items-start gap-4 ${className}`}
      style={{
        background: 'linear-gradient(to right, rgba(212, 88, 88, 0.05), rgba(28, 28, 33, 0.8))',
      }}
    >
      <div
        className="shrink-0 w-10 h-10 rounded-full flex items-center justify-center mt-1"
        style={{ background: 'rgba(212, 88, 88, 0.1)', color: 'var(--color-error)' }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <circle cx="12" cy="12" r="10" />
          <line x1="12" y1="8" x2="12" y2="12" />
          <line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
      </div>

      <div className="flex-1">
        <h3 className="text-lg font-semibold mb-1" style={{ color: 'var(--color-text-primary)' }}>
          {title}
        </h3>
        <p className="text-sm mb-4" style={{ color: 'var(--color-text-secondary)' }}>
          {message}
        </p>

        {onRetry && (
          <button
            onClick={onRetry}
            className="text-sm font-medium px-4 py-2 rounded-lg transition-colors"
            style={{
              background: 'rgba(255, 255, 255, 0.05)',
              color: 'var(--color-text-primary)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
            }}
          >
            Try Again
          </button>
        )}
      </div>
    </div>
  );
}
