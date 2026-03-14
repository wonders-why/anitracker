import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { RecommendedAnime, UserProfile, UserAnimeItem } from '@/api/types';
import { generateRecommendations } from '@/algorithms/recommend';
import { analyzeBehavior } from '@/algorithms/behaviorAnalysis';
import type { BehaviorProfile } from '@/api/types';

interface RecommendationState {
  recommendations: RecommendedAnime[];
  profile: UserProfile | null;
  behavior: BehaviorProfile | null;
  lastComputedAt: number | null;
  isComputing: boolean;

  // Actions
  computeRecommendations: (userList: UserAnimeItem[]) => Promise<void>;
  clearRecommendations: () => void;
  checkStaleness: (userList: UserAnimeItem[]) => void;
}

export const useRecommendationStore = create<RecommendationState>()(
  persist(
    (set, get) => ({
      recommendations: [],
      profile: null,
      behavior: null,
      lastComputedAt: null,
      isComputing: false,

      computeRecommendations: async (userList: UserAnimeItem[]) => {
        // Prevent concurrent compute runs
        if (get().isComputing) return;
        
        // If the user hasn't watched anything, clear and return
        if (userList.length === 0) {
          get().clearRecommendations();
          return;
        }

        set({ isComputing: true });

        try {
          const { recommendations, profile } = await generateRecommendations(userList, 20);
          const behavior = analyzeBehavior(userList);

          set({
            recommendations,
            profile,
            behavior,
            lastComputedAt: Date.now(),
            isComputing: false,
          });
        } catch (error) {
          console.error('Failed to compute recommendations:', error);
          set({ isComputing: false });
        }
      },

      clearRecommendations: () => set({ 
        recommendations: [], 
        profile: null, 
        behavior: null,
        lastComputedAt: null 
      }),

      checkStaleness: (userList: UserAnimeItem[]) => {
        const { lastComputedAt, computeRecommendations } = get();
        
        // If never computed, or it's been > 1 hour since last computation, trigger recompute
        if (!lastComputedAt || (Date.now() - lastComputedAt > 60 * 60 * 1000)) {
          computeRecommendations(userList);
        }
      },
    }),
    {
      name: 'anitracker-recommendations',
    }
  )
);
