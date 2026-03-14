import { useUserListStore } from '@/stores/userListStore';

export function ListStatsBar() {
  const { getAllItems } = useUserListStore();
  const items = getAllItems();

  const total = items.length;
  if (total === 0) return null;

  const counts = {
    watching: items.filter(i => i.status === 'watching').length,
    completed: items.filter(i => i.status === 'completed').length,
    on_hold: items.filter(i => i.status === 'on_hold').length,
    dropped: items.filter(i => i.status === 'dropped').length,
    plan_to_watch: items.filter(i => i.status === 'plan_to_watch').length,
  };

  const getPercent = (count: number) => {
    return total > 0 ? (count / total) * 100 : 0;
  };

  // Safe color mappings aligned with MAL standards
  const colors = {
    watching: '#2db039', // Green
    completed: '#26448f', // Blue
    on_hold: '#f9d457', // Yellow
    dropped: '#a12f31', // Red
    plan_to_watch: '#c3c3c3', // Gray
  };

  return (
    <div className="glass-heavy rounded-2xl p-6 border border-[var(--color-border)] mb-8 animate-fade-in">
      <h3 className="text-lg font-bold mb-4" style={{ fontFamily: 'var(--font-display)', color: 'var(--color-text-primary)' }}>
        List Summary
      </h3>

      {/* Distribution Bar */}
      <div className="h-2 w-full flex rounded-full overflow-hidden mb-6 shadow-inner">
        <div style={{ width: `${getPercent(counts.watching)}%`, backgroundColor: colors.watching }} title={`Watching: ${counts.watching}`} />
        <div style={{ width: `${getPercent(counts.completed)}%`, backgroundColor: colors.completed }} title={`Completed: ${counts.completed}`} />
        <div style={{ width: `${getPercent(counts.on_hold)}%`, backgroundColor: colors.on_hold }} title={`On Hold: ${counts.on_hold}`} />
        <div style={{ width: `${getPercent(counts.dropped)}%`, backgroundColor: colors.dropped }} title={`Dropped: ${counts.dropped}`} />
        <div style={{ width: `${getPercent(counts.plan_to_watch)}%`, backgroundColor: colors.plan_to_watch }} title={`Plan to Watch: ${counts.plan_to_watch}`} />
      </div>

      {/* Legend Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: colors.watching }} />
          <div className="flex flex-col">
            <span className="text-xs uppercase tracking-wider font-semibold text-[var(--color-text-muted)]">Watching</span>
            <span className="text-lg font-bold text-[var(--color-text-primary)]">{counts.watching}</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: colors.completed }} />
          <div className="flex flex-col">
            <span className="text-xs uppercase tracking-wider font-semibold text-[var(--color-text-muted)]">Completed</span>
            <span className="text-lg font-bold text-[var(--color-text-primary)]">{counts.completed}</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: colors.on_hold }} />
          <div className="flex flex-col">
            <span className="text-xs uppercase tracking-wider font-semibold text-[var(--color-text-muted)]">On Hold</span>
            <span className="text-lg font-bold text-[var(--color-text-primary)]">{counts.on_hold}</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: colors.dropped }} />
          <div className="flex flex-col">
            <span className="text-xs uppercase tracking-wider font-semibold text-[var(--color-text-muted)]">Dropped</span>
            <span className="text-lg font-bold text-[var(--color-text-primary)]">{counts.dropped}</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: colors.plan_to_watch }} />
          <div className="flex flex-col">
            <span className="text-xs uppercase tracking-wider font-semibold text-[var(--color-text-muted)]">Planned</span>
            <span className="text-lg font-bold text-[var(--color-text-primary)]">{counts.plan_to_watch}</span>
          </div>
        </div>

      </div>
    </div>
  );
}
