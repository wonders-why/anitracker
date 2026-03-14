import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell, ReferenceLine } from 'recharts';
import type { UserAnimeItem } from '@/api/types';

interface ScoreChartProps {
  userList: UserAnimeItem[];
  meanScore: number;
}

export function ScoreChart({ userList, meanScore }: ScoreChartProps) {
  const scoredItems = userList.filter(i => i.score > 0);

  // Initialize bins 1-10
  const distribution: Record<number, number> = {
    1:0, 2:0, 3:0, 4:0, 5:0, 6:0, 7:0, 8:0, 9:0, 10:0
  };

  scoredItems.forEach(item => {
    // Safety check just in case float sneaks in
    const s = Math.round(item.score);
    if (s >= 1 && s <= 10) distribution[s]++;
  });

  const data = Object.entries(distribution).map(([score, count]) => ({
    name: score.toString(),
    count
  }));

  if (scoredItems.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-center text-sm" style={{ color: 'var(--color-text-muted)' }}>
        Rate some anime to see your score distribution.
      </div>
    );
  }

  return (
    <div className="glass-heavy rounded-2xl p-6 border border-[var(--color-border)] h-full flex flex-col">
      <div className="flex justify-between items-start mb-6">
        <div>
          <h3 className="text-lg font-bold mb-1" style={{ fontFamily: 'var(--font-display)', color: 'var(--color-text-primary)' }}>
            Score Distribution
          </h3>
          <p className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
            How you rate the shows you watch.
          </p>
        </div>
        <div className="text-right">
          <span className="text-2xl font-bold font-display" style={{ color: 'var(--color-accent)' }}>
            {meanScore.toFixed(2)}
          </span>
          <span className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-text-muted)]">
            Mean Score
          </span>
        </div>
      </div>
      
      <div className="w-full h-64 mt-auto">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <XAxis 
              dataKey="name" 
              tick={{ fill: 'var(--color-text-secondary)', fontSize: 12 }} 
              axisLine={false} 
              tickLine={false} 
            />
            <YAxis 
              tick={{ fill: 'var(--color-text-muted)', fontSize: 11 }} 
              axisLine={false} 
              tickLine={false}
              allowDecimals={false}
            />
            <Tooltip 
              cursor={{ fill: 'rgba(255,255,255,0.05)' }}
              contentStyle={{ 
                backgroundColor: 'rgba(0,0,0,0.8)', 
                borderColor: 'var(--color-border)',
                borderRadius: '8px',
                color: 'var(--color-text-primary)'
              }}
              formatter={(value: any) => [value, 'Anime']}
            />
            <ReferenceLine x={Math.round(meanScore).toString()} stroke="var(--color-accent)" strokeDasharray="3 3" opacity={0.5} />
            <Bar dataKey="count" radius={[4, 4, 0, 0]}>
              {data.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={parseInt(entry.name) >= meanScore ? 'var(--color-accent)' : 'var(--color-border-light)'} 
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
