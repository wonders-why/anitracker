import type { UserAnimeItem, RecommendedAnime, UserProfile } from '@/api/types';
import { normalizeUserProfile } from './normalize';
import { fetchCandidates } from './fetchCandidates';
import { scoreCandidate } from './scoreCandidate';

/**
 * Main Orchestrator for Recommendations
 * 1. Normalize user list -> UserProfile
 * 2. Fetch candidates outside the user's list
 * 3. Score all candidates
 * 4. Sort and return top 20
 */
export async function generateRecommendations(
  userList: UserAnimeItem[],
  targetCount = 20
): Promise<{ recommendations: RecommendedAnime[]; profile: UserProfile }> {
  
  // 1. Build Profile
  const profile = normalizeUserProfile(userList);

  // Extract set of IDs to NOT recommend (already in list)
  const excludeIds = new Set(userList.map(i => i.mal_id));

  // 2. Fetch ~100 diverse candidates
  const candidates = await fetchCandidates(excludeIds, 100);

  // 3. Score candidates
  const scoredCandidates: RecommendedAnime[] = [];

  for (const candidate of candidates) {
    const scored = scoreCandidate(candidate, profile);
    if (scored && scored.recommendationScore > 40) { // minimum threshold
      scoredCandidates.push(scored);
    }
  }

  // 4. Sort descending by score
  scoredCandidates.sort((a, b) => b.recommendationScore - a.recommendationScore);

  // Return top N
  return {
    recommendations: scoredCandidates.slice(0, targetCount),
    profile
  };
}
