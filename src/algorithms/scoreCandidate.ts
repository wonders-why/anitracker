import type { Anime, UserProfile, RecommendedAnime } from '@/api/types';

/**
 * Formula: 
 * Score = (Genre * 0.45) + (Studio * 0.15) + (Popularity * 0.20) + (Rating * 0.10) + (Novelty * 0.10)
 */
export function scoreCandidate(anime: Anime, profile: UserProfile): RecommendedAnime | null {
  // If no genres, it's a completely unknown quantity, skip it
  if (!anime.genres || anime.genres.length === 0) return null;

  // 1. Genre Score (0-1)
  let genreScore = 0;
  const genreMatches = anime.genres.map(g => profile.genreAffinity[g.name] || 0);
  if (genreMatches.length > 0) {
    // Take the average of their matched affinities
    // If they have high affinity for one but 0 for the others, it hurts the score
    genreScore = genreMatches.reduce((a, b) => a + b, 0) / genreMatches.length;
    // Boost if there's an exact high affinity match
    if (Math.max(...genreMatches) > 0.8) genreScore += 0.2;
    genreScore = Math.min(genreScore, 1.0);
  }

  // 2. Studio Score (0-1)
  let studioScore = 0;
  if (anime.studios?.length > 0) {
    const studioMatches = anime.studios.map(s => profile.studioAffinity[s.name] || 0);
    studioScore = Math.max(...studioMatches); // Only care if they like AT LEAST ONE studio
  }

  // 3. Popularity Score (0-1)
  // Inverse scale based on MAL rank. 1 = extremely popular, 0 = obscure
  let popularityScore = 0;
  if (anime.popularity) {
    // 1 to 500 = 1.0 to 0.5
    // 500+ = 0.5 fading to 0
    popularityScore = Math.max(1 - (anime.popularity / 2000), 0.1); 
  } else {
    popularityScore = 0.5; // Neutral fallback
  }

  // 4. Rating Score (0-1)
  let ratingScore = 0;
  if (anime.score) {
    // Scale 5.0 - 10.0 to 0.0 - 1.0
    ratingScore = Math.max((anime.score - 5) / 5, 0);
  }

  // 5. Novelty Bonus (0-1)
  // Highly rated but lower popularity = hidden gem bonus
  // Only applies if it matches at least one of their genres reasonably well
  let noveltyBonus = 0;
  if (ratingScore > 0.6 && popularityScore < 0.4 && genreScore > 0.3) {
    noveltyBonus = 1.0; 
  }

  // Final Weighted Calculation
  const finalScore = 
    (genreScore * 0.45) +
    (studioScore * 0.15) +
    (popularityScore * 0.20) +
    (ratingScore * 0.10) +
    (noveltyBonus * 0.10);

  // Return formatted payload (score 0-100)
  return {
    ...anime,
    recommendationScore: Math.round(finalScore * 100),
    scoreBreakdown: {
      genreScore: Math.round(genreScore * 100),
      studioScore: Math.round(studioScore * 100),
      popularityScore: Math.round(popularityScore * 100),
      ratingScore: Math.round(ratingScore * 100),
      noveltyBonus: Math.round(noveltyBonus * 100),
    }
  };
}
