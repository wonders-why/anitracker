import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { getUserFullAnimeList } from '@/api/jikan';
import type { UserAnimeItem, UserAnimeStatus } from '@/api/types';

interface UserListState {
  items: Record<number, UserAnimeItem>; // indexed by MAL ID
  isLoading: boolean;
  error: string | null;
  lastFetched: number | null;

  fetchUserList: (username: string) => Promise<void>;
  getByStatus: (status: UserAnimeStatus) => UserAnimeItem[];
  getById: (malId: number) => UserAnimeItem | undefined;
  updateItemStatus: (malId: number, status: UserAnimeStatus) => void;
  updateItemScore: (malId: number, score: number) => void;
  updateEpisodesWatched: (malId: number, episodes: number) => void;
  addItem: (item: UserAnimeItem) => void;
  removeItem: (malId: number) => void;
  clearList: () => void;
  getAllItems: () => UserAnimeItem[];
}

export const useUserListStore = create<UserListState>()(
  persist(
    (set, get) => ({
      items: {},
      isLoading: false,
      error: null,
      lastFetched: null,

      fetchUserList: async (username: string) => {
        set({ isLoading: true, error: null });
        try {
          const allItems = await getUserFullAnimeList(username);
          const indexed: Record<number, UserAnimeItem> = {};
          allItems.forEach((item) => {
            indexed[item.mal_id] = item;
          });
          set({
            items: indexed,
            isLoading: false,
            lastFetched: Date.now(),
          });
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Failed to fetch list';
          set({ isLoading: false, error: message });
        }
      },

      getByStatus: (status: UserAnimeStatus) => {
        const { items } = get();
        return Object.values(items).filter((item) => item.status === status);
      },

      getById: (malId: number) => {
        return get().items[malId];
      },

      updateItemStatus: (malId: number, status: UserAnimeStatus) => {
        set((state) => {
          const item = state.items[malId];
          if (!item) return state;
          return {
            items: {
              ...state.items,
              [malId]: { ...item, status },
            },
          };
        });
      },

      updateItemScore: (malId: number, score: number) => {
        set((state) => {
          const item = state.items[malId];
          if (!item) return state;
          return {
            items: {
              ...state.items,
              [malId]: { ...item, score },
            },
          };
        });
      },

      updateEpisodesWatched: (malId: number, episodes: number) => {
        set((state) => {
          const item = state.items[malId];
          if (!item) return state;
          return {
            items: {
              ...state.items,
              [malId]: { ...item, episodesWatched: episodes },
            },
          };
        });
      },

      addItem: (item: UserAnimeItem) => {
        set((state) => ({
          items: {
            ...state.items,
            [item.mal_id]: item,
          },
        }));
      },

      removeItem: (malId: number) => {
        set((state) => {
          const newItems = { ...state.items };
          delete newItems[malId];
          return { items: newItems };
        });
      },

      clearList: () => {
        set({ items: {}, lastFetched: null });
      },

      getAllItems: () => {
        return Object.values(get().items);
      },
    }),
    {
      name: 'anitracker-user-list',
      partialize: (state) => ({
        items: state.items,
        lastFetched: state.lastFetched,
      }),
    }
  )
);
