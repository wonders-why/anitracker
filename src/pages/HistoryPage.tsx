import { useNavigate } from 'react-router-dom';
import { useHistoryStore } from '@/stores/historyStore';
import { EmptyState } from '@/components/ui/EmptyState';

export function HistoryPage() {
  const navigate = useNavigate();
  const { history, clearHistory } = useHistoryStore();

  if (history.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 animate-fade-in text-center flex flex-col items-center">
        <EmptyState 
          icon={
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/>
              <polyline points="12 6 12 12 16 14"/>
            </svg>
          }
          title="No History Yet"
          message="Anime you view will appear here so you can easily find them again."
        />
        <button 
          onClick={() => navigate('/')}
          className="mt-8 px-6 py-2.5 rounded-lg font-bold transition-all text-sm uppercase tracking-wider bg-[var(--color-bg-elevated)] border border-[var(--color-border)] hover:bg-[var(--color-bg-hover)] text-[var(--color-text-primary)] shadow-sm"
        >
          Explore Now
        </button>
      </div>
    );
  }

  // Group by date (Today, Yesterday, Older)
  const groupedHistory = history.reduce((acc, item) => {
    const date = new Date(item.visitedAt);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    let group = 'Older';
    if (date.toDateString() === today.toDateString()) {
      group = 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      group = 'Yesterday';
    }

    if (!acc[group]) acc[group] = [];
    acc[group].push(item);
    return acc;
  }, {} as Record<string, typeof history>);

  const groupOrder = ['Today', 'Yesterday', 'Older'];

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 animate-fade-in">
      
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold mb-2" style={{ fontFamily: 'var(--font-display)', color: 'var(--color-text-primary)' }}>
            Viewing History
          </h1>
          <p style={{ color: 'var(--color-text-secondary)' }}>
            Your recently visited archives, stored locally on your device.
          </p>
        </div>
        <button
          onClick={clearHistory}
          className="px-4 py-2 rounded-lg text-sm font-semibold text-[var(--color-error)] border border-[var(--color-error)]/30 hover:bg-[var(--color-error)] hover:text-white transition-all self-start md:self-auto"
        >
          Clear History
        </button>
      </div>

      <div className="flex flex-col gap-8">
        {groupOrder.map(group => {
          if (!groupedHistory[group] || groupedHistory[group].length === 0) return null;

          return (
            <div key={group} className="animate-fade-in-up">
              <h2 className="text-lg font-bold mb-4 uppercase tracking-wider text-[var(--color-text-muted)] border-b border-[var(--color-border)] pb-2">
                {group}
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {groupedHistory[group].map((item, idx) => (
                  <div 
                    key={`${item.mal_id}-${idx}`}
                    className="group cursor-pointer aspect-[2/3] rounded-xl overflow-hidden relative"
                    onClick={() => navigate(`/anime/${item.mal_id}`)}
                  >
                    <img 
                      src={item.imageUrl} 
                      alt={item.title} 
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-80 group-hover:opacity-100 transition-opacity" />
                    
                    <div className="absolute inset-x-0 bottom-0 p-3 flex flex-col justify-end translate-y-2 group-hover:translate-y-0 transition-transform">
                      <h3 className="font-semibold text-sm line-clamp-2 text-white drop-shadow-md">
                        {item.title}
                      </h3>
                      <span className="text-[10px] text-zinc-400 mt-1 uppercase tracking-wider">
                        {new Date(item.visitedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
}
