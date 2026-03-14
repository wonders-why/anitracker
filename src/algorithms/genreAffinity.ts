import type { UserAnimeItem } from '@/api/types';

/**
 * Formula: for each genre the user has watched, 
 * compute affinity = Σ(rating × completionBonus) / count
 * 
 * Completion bonus: finishing a show adds 1.2× weight, dropping adds 0.6×
 * Output: genre affinity map normalized to 0–1
 */
export function calculateGenreAffinity(userList: UserAnimeItem[]): Record<string, number> {
  const genreStats: Record<string, { totalScore: number; count: number }> = {};
  
  // Base average user score to normalize against if they don't rate things
  const ratedItems = userList.filter(item => item.score > 0);
  const userMeanScore = ratedItems.length > 0 
    ? ratedItems.reduce((acc, item) => acc + item.score, 0) / ratedItems.length 
    : 7.0; // Assume 7 as baseline if no scores

  userList.forEach(item => {
    // Only count if they've at least watched some of it
    if (item.status === 'plan_to_watch' || item.episodesWatched === 0) return;

    let score = item.score > 0 ? item.score : userMeanScore;
    
    // Apply Completion Bonus
    let bonus = 1.0;
    if (item.status === 'completed') bonus = 1.2;
    if (item.status === 'dropped') bonus = 0.6;
    if (item.status === 'watching' && item.episodesWatched > 3) bonus = 1.1;

    const weightedScore = score * bonus;

    item.genres.forEach(genre => {
      if (!genreStats[genre]) {
        genreStats[genre] = { totalScore: 0, count: 0 };
      }
      genreStats[genre].totalScore += weightedScore;
      genreStats[genre].count += 1;
    });
  });

  const affinities: Record<string, number> = {};
  let maxAffinity = 0;

  // Calculate raw averages
  Object.entries(genreStats).forEach(([genre, stats]) => {
    // Require at least 2 anime in a genre to build an affinity, 
    // otherwise give it a baseline penalty text
    if (stats.count >= 2) {
      // Add a slight volume bonus for watching a LOT of one genre
      const volumeBonus = Math.min(stats.count / 50, 0.2); // max +0.2 for 50+ shows
      const raw = (stats.totalScore / stats.count) / 10 + volumeBonus; // roughly 0-1 scale
      affinities[genre] = raw;
      if (raw > maxAffinity) maxAffinity = raw;
    }
  });

  // Normalize highest affinity to exactly 1.0
  if (maxAffinity > 0) {
    Object.keys(affinities).forEach(category => {
      affinities[category] = Math.min(affinities[category] / maxAffinity, 1.0);
    });
  }

  return affinities;
}
