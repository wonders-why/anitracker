import { useEffect } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { useUserListStore } from '@/stores/userListStore';
import { useRecommendationStore } from '@/stores/recommendationStore';

import { GenreChart } from '@/components/profile/GenreChart';
import { ScoreChart } from '@/components/profile/ScoreChart';

export function ProfilePage() {
  const { isConnected, malUsername: username, userProfile: authProfile } = useAuthStore();
  const { getAllItems } = useUserListStore();
  const { profile, behavior, checkStaleness, isComputing } = useRecommendationStore();

  const items = getAllItems();

  // Trigger analysis if they have items but no profile/behavior computed yet
  useEffect(() => {
    if (items.length > 0) {
      checkStaleness(items);
    }
  }, [items.length, checkStaleness]);

  if (!isConnected) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center animate-fade-in">
        <h1 className="text-4xl font-bold mb-4" style={{ fontFamily: 'var(--font-display)', color: 'var(--color-text-primary)' }}>
          Collector Profile
        </h1>
        <p className="text-lg mb-8 max-w-lg mx-auto" style={{ color: 'var(--color-text-secondary)' }}>
          Connect your MyAnimeList account to securely sync your data and unlock deep analytical insights about your viewing habits.
        </p>
        <button className="px-8 py-3.5 rounded-xl font-bold transition-all text-sm uppercase tracking-wider bg-[linear-gradient(135deg,var(--color-accent),var(--color-accent-dark))] text-[var(--color-bg-primary)] shadow-[var(--shadow-glow)] hover:scale-105 active:scale-95">
          Connect MAL Account
        </button>
      </div>
    );
  }

  // Calculate top uncompleted watching item
  const watching = items.filter(i => i.status === 'watching').sort((a,b) => b.score - a.score);
  const topWatching = watching.length > 0 ? watching[0] : null;

  return (
    <div className="max-w-[1400px] mx-auto px-4 md:px-8 py-8 animate-fade-in">
      
      {/* Header Profile Section */}
      <div className="flex flex-col md:flex-row items-center md:items-start gap-8 mb-12">
        
        {/* Avatar */}
        <div className="w-32 h-32 md:w-48 md:h-48 rounded-full overflow-hidden shrink-0 border-4 border-[var(--color-border)] shadow-2xl relative">
          {authProfile?.images?.jpg?.image_url ? (
            <img src={authProfile.images.jpg.image_url} alt={username || 'User'} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-zinc-800 flex items-center justify-center text-4xl">
              {username ? username.charAt(0).toUpperCase() : '?'}
            </div>
          )}
          <div className="absolute inset-0 rounded-full border border-white/10 pointer-events-none" />
        </div>

        {/* Info */}
        <div className="flex-1 text-center md:text-left mt-2 md:mt-6">
          <h1 className="text-4xl md:text-6xl font-bold mb-2 tracking-tight" style={{ fontFamily: 'var(--font-display)', color: 'var(--color-text-primary)' }}>
            {username || 'Connected User'}
          </h1>
          <p className="text-lg mb-6" style={{ color: 'var(--color-text-secondary)' }}>
            MyAnimeList Synchronized
          </p>

          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
            <StatPill label="Total Watched" value={items.length} />
            <StatPill label="Completed" value={profile?.totalCompleted || items.filter(i => i.status === 'completed').length} />
            <StatPill label="Mean Score" value={profile?.overallMeanScore?.toFixed(2) || '0.00'} color="var(--color-accent)" />
          </div>
        </div>

      </div>

      {isComputing ? (
        <div className="py-24 text-center">
          <div className="inline-block w-8 h-8 rounded-full border-4 border-[var(--color-border)] border-t-[var(--color-accent)] animate-spin mb-4" />
          <p className="text-sm tracking-widest uppercase font-bold text-[var(--color-text-muted)] animate-pulse">Running Algorithmic Assessment...</p>
        </div>
      ) : profile && behavior ? (
        <div className="flex flex-col gap-8">
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <GenreChart profile={profile} />
            <ScoreChart userList={items} meanScore={profile.overallMeanScore} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            
            <AnalyticsCard 
              title="Viewing Pace" 
              value={behavior.isBinger ? 'Binger' : 'Casual'} 
              subtitle={behavior.isBinger ? 'Completes 12-ep shows in <4 days' : 'Takes their time watching'}
              icon={(
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="5 3 19 12 5 21 5 3"/>
                </svg>
              )}
            />

            <AnalyticsCard 
              title="Episode Tolerance" 
              value={`${Math.round(profile.avgEpisodeTolerance)} Eps`} 
              subtitle="Average series length finished"
              icon={(
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                </svg>
              )}
            />

            <AnalyticsCard 
              title="Top Studio" 
              value={Object.entries(profile.studioAffinity).sort((a,b) => b[1]-a[1])[0]?.[0] || 'None'} 
              subtitle="Highest studio affinity"
              icon={(
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
                </svg>
              )}
            />

            <AnalyticsCard 
              title="Drop Risk" 
              value={`${Math.round(behavior.earlyDropRate * 100)}%`} 
              subtitle="Ratio of shows dropped early (<3 eps)"
              icon={(
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
                  <line x1="12" y1="9" x2="12" y2="13"/>
                  <line x1="12" y1="17" x2="12.01" y2="17"/>
                </svg>
              )}
            />

          </div>

          {topWatching && (
            <div className="glass flex flex-col md:flex-row items-center gap-6 p-6 rounded-2xl border border-[var(--color-border-accent)]">
              <img src={topWatching.imageUrl} alt={topWatching.title} className="w-24 h-32 object-cover rounded-lg shadow-lg" />
              <div className="flex-1 text-center md:text-left">
                <h3 className="text-xs uppercase tracking-widest font-bold mb-2" style={{ color: 'var(--color-accent)' }}>Currently Focusing On</h3>
                <h4 className="text-xl md:text-2xl font-bold mb-2 text-[var(--color-text-primary)]">{topWatching.titleEnglish || topWatching.title}</h4>
                <div className="flex items-center justify-center md:justify-start gap-2 text-sm text-[var(--color-text-secondary)]">
                  <span className="font-mono bg-black/40 px-2 py-0.5 rounded border border-[var(--color-border)]">Ep {topWatching.episodesWatched} / {topWatching.episodes || '?'}</span>
                  <span>•</span>
                  <span>Your Score: <strong className="text-white">{topWatching.score || '-'}</strong></span>
                </div>
              </div>
            </div>
          )}

        </div>
      ) : (
        <div className="py-24 text-center glass-heavy rounded-2xl border border-[var(--color-border)] text-[var(--color-text-secondary)]">
          Add some anime to your list to generate your algorithmic profile.
        </div>
      )}

    </div>
  );
}

// Helpers
function StatPill({ label, value, color = 'var(--color-text-primary)' }: { label: string; value: string | number; color?: string }) {
  return (
    <div className="glass px-4 py-2 flex items-baseline gap-2 rounded-xl border border-[var(--color-border)]">
      <span className="text-2xl font-bold font-display" style={{ color }}>{value}</span>
      <span className="text-[10px] uppercase font-bold tracking-widest text-[var(--color-text-muted)]">{label}</span>
    </div>
  );
}

function AnalyticsCard({ title, value, subtitle, icon }: { title: string; value: string; subtitle: string; icon: React.ReactNode }) {
  return (
    <div className="glass-heavy p-5 rounded-2xl border border-[var(--color-border)] flex flex-col items-start hover:border-[var(--color-border-light)] transition-colors">
      <div className="w-10 h-10 rounded-lg flex items-center justify-center mb-4 bg-[var(--color-bg-surface)] text-[var(--color-accent)]">
        {icon}
      </div>
      <h3 className="text-xs font-bold uppercase tracking-wider text-[var(--color-text-muted)] mb-1">{title}</h3>
      <span className="text-2xl font-bold text-[var(--color-text-primary)] mb-1 tracking-tight">{value}</span>
      <span className="text-xs text-[var(--color-text-secondary)]">{subtitle}</span>
    </div>
  );
}
