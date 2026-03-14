import { useState, useMemo } from 'react';
import { useUserListStore } from '@/stores/userListStore';
import { useAuthStore } from '@/stores/authStore';
import { ListItemCard } from '@/components/list/ListItemCard';
import { ListFilterBar, type SortOption } from '@/components/list/ListFilterBar';
import { ListStatsBar } from '@/components/list/ListStatsBar';
import type { UserAnimeStatus } from '@/api/types';

const TABS: { id: UserAnimeStatus | 'all'; label: string }[] = [
  { id: 'all', label: 'All Anime' },
  { id: 'watching', label: 'Watching' },
  { id: 'completed', label: 'Completed' },
  { id: 'on_hold', label: 'On Hold' },
  { id: 'dropped', label: 'Dropped' },
  { id: 'plan_to_watch', label: 'Plan to Watch' },
];

export function MyListPage() {
  const { isConnected } = useAuthStore();
  const { getAllItems, getByStatus } = useUserListStore();

  const items = getAllItems();

  const [activeTab, setActiveTab] = useState<UserAnimeStatus | 'all'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('updated');
  const [sortDesc, setSortDesc] = useState(true);

  // Filter & Sort Logic
  const processedItems = useMemo(() => {
    // 1. Filter by Tab Status
    let result = activeTab === 'all' ? [...items] : getByStatus(activeTab);

    // 2. Filter by Search Term
    if (searchTerm.trim()) {
      const lowerQuery = searchTerm.toLowerCase();
      result = result.filter(item => 
        item.title.toLowerCase().includes(lowerQuery) || 
        (item.titleEnglish && item.titleEnglish.toLowerCase().includes(lowerQuery))
      );
    }

    // 3. Sort
    result.sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'title':
          const titleA = a.titleEnglish || a.title;
          const titleB = b.titleEnglish || b.title;
          comparison = titleA.localeCompare(titleB);
          break;
        case 'score':
          comparison = a.score - b.score;
          break;
        case 'progress':
          const progA = a.episodes ? a.episodesWatched / a.episodes : 0;
          const progB = b.episodes ? b.episodesWatched / b.episodes : 0;
          comparison = progA - progB;
          break;
        case 'updated':
        default:
          /* Currently we don't store strict 'updatedAt' per item, 
             so we will fallback to sorting by mal_id as a proxy for 'recently added' for now */
          comparison = a.mal_id - b.mal_id;
          break;
      }

      return sortDesc ? -comparison : comparison;
    });

    return result;
  }, [items, activeTab, searchTerm, sortBy, sortDesc, getByStatus]);

  if (!isConnected) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-24 text-center animate-fade-in">
        <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-[var(--color-bg-elevated)] flex items-center justify-center">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ color: 'var(--color-text-muted)' }}>
            <path d="M16 21v-2a4 4 0 0 0-4-4H5c-1.1 0-2 .9-2 2v2M21 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75M7 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />
          </svg>
        </div>
        <h1 className="text-4xl font-bold mb-4" style={{ fontFamily: 'var(--font-display)', color: 'var(--color-text-primary)' }}>
          Your Anime List
        </h1>
        <p className="text-lg mb-8 max-w-lg mx-auto" style={{ color: 'var(--color-text-secondary)' }}>
          Connect your MyAnimeList account to securely sync, manage, and analyze your anime tracking history.
        </p>
        <button className="px-8 py-3.5 rounded-xl font-bold transition-all text-sm uppercase tracking-wider bg-[linear-gradient(135deg,var(--color-accent),var(--color-accent-dark))] text-[var(--color-bg-primary)] shadow-[var(--shadow-glow)] hover:scale-105 active:scale-95">
          Connect Account
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 animate-fade-in">
      
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold mb-2" style={{ fontFamily: 'var(--font-display)', color: 'var(--color-text-primary)' }}>
          My List
        </h1>
        <p style={{ color: 'var(--color-text-secondary)' }}>Manage your tracking and ratings</p>
      </div>

      <ListStatsBar />

      {/* Navigation Tabs */}
      <div className="flex overflow-x-auto no-scrollbar gap-2 mb-8 border-b border-[var(--color-border)]">
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-3 text-sm font-semibold whitespace-nowrap transition-colors relative`}
            style={{
              color: activeTab === tab.id ? 'var(--color-accent)' : 'var(--color-text-secondary)',
            }}
          >
            {tab.label}
            {activeTab === tab.id && (
              <div 
                className="absolute bottom-0 left-0 right-0 h-0.5"
                style={{ backgroundColor: 'var(--color-accent)', boxShadow: '0 0 10px var(--color-accent)' }}
              />
            )}
          </button>
        ))}
      </div>

      <ListFilterBar 
        searchTerm={searchTerm} setSearchTerm={setSearchTerm}
        sortBy={sortBy} setSortBy={setSortBy}
        sortDesc={sortDesc} setSortDesc={setSortDesc}
        totalItems={processedItems.length}
      />

      {/* Content Grid */}
      {processedItems.length === 0 ? (
        <div className="py-24 text-center glass-heavy rounded-2xl border border-[var(--color-border)]">
          <p className="text-[var(--color-text-muted)] text-lg">No anime found matching these filters.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {processedItems.map(item => (
            <div key={item.mal_id} className="animate-fade-in-up stagger-1">
              <ListItemCard item={item} />
            </div>
          ))}
        </div>
      )}

    </div>
  );
}
