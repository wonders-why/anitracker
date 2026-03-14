import { ResponsiveContainer, Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Tooltip } from 'recharts';
import type { UserProfile } from '@/api/types';

interface GenreChartProps {
  profile: UserProfile;
}

export function GenreChart({ profile }: GenreChartProps) {
  // Convert affinity map to sorted array for radar chart
  const data = Object.entries(profile.genreAffinity)
    .sort((a, b) => b[1] - a[1]) // Sort desc by value
    .slice(0, 8) // Top 8 genres to keep radar clean
    .map(([genre, value]) => ({
      subject: genre,
      A: Math.round(value * 100),
      fullMark: 100,
    }));

  if (data.length < 3) {
    return (
      <div className="h-64 flex items-center justify-center text-center text-sm" style={{ color: 'var(--color-text-muted)' }}>
        Track more anime to generate a genre affinity chart.
      </div>
    );
  }

  return (
    <div className="glass-heavy rounded-2xl p-6 border border-[var(--color-border)] h-full">
      <h3 className="text-lg font-bold mb-2" style={{ fontFamily: 'var(--font-display)', color: 'var(--color-text-primary)' }}>
        Genre Affinity
      </h3>
      <p className="text-xs mb-4" style={{ color: 'var(--color-text-secondary)' }}>
        Your calculated preference map based on ratings and completion bonuses.
      </p>
      
      <div className="w-full h-80">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="75%" data={data}>
            <PolarGrid stroke="var(--color-border-light)" />
            <PolarAngleAxis 
              dataKey="subject" 
              tick={{ fill: 'var(--color-text-primary)', fontSize: 11, fontWeight: 'bold' }} 
            />
            <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
            <Radar
              name="Affinity Score"
              dataKey="A"
              stroke="var(--color-accent)"
              fill="var(--color-accent-glow)"
              fillOpacity={0.5}
            />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: 'rgba(0,0,0,0.8)', 
                borderColor: 'var(--color-border-accent)',
                borderRadius: '8px',
                color: 'var(--color-text-primary)'
              }}
              itemStyle={{ color: 'var(--color-accent)' }}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
