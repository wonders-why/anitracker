import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { HistoryItem } from '@/api/types';

const MAX_HISTORY_ITEMS = 50;

interface HistoryState {
  items: HistoryItem[];
  addToHistory: (item: Omit<HistoryItem, 'visitedAt'>) => void;
  removeFromHistory: (malId: number) => void;
  clearHistory: () => void;
  getHistory: () => HistoryItem[];
}

export const useHistoryStore = create<HistoryState>()(
  persist(
    (set, get) => ({
      items: [],

      addToHistory: (item) => {
        set((state) => {
          // Don't add if most recent entry is the same anime
          if (state.items.length > 0 && state.items[0].mal_id === item.mal_id) {
            // Just update timestamp
            const updated = [...state.items];
            updated[0] = { ...updated[0], visitedAt: Date.now() };
            return { items: updated };
          }

          // Remove existing entry if present (to move to top)
          const filtered = state.items.filter((h) => h.mal_id !== item.mal_id);

          // Add to front
          const newItems = [
            { ...item, visitedAt: Date.now() },
            ...filtered,
          ].slice(0, MAX_HISTORY_ITEMS);

          return { items: newItems };
        });
      },

      removeFromHistory: (malId: number) => {
        set((state) => ({
          items: state.items.filter((h) => h.mal_id !== malId),
        }));
      },

      clearHistory: () => {
        set({ items: [] });
      },

      getHistory: () => {
        return get().items;
      },
    }),
    {
      name: 'anitracker-history',
    }
  )
);
