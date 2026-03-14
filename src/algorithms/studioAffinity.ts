import type { UserAnimeItem } from '@/api/types';

/**
 * Formula is identical to genre affinity but heavily discounted.
 * Studios matter less than genres overall.
 * Output: studio affinity map (0-1)
 */
export function calculateStudioAffinity(userList: UserAnimeItem[]): Record<string, number> {
  const studioStats: Record<string, { totalScore: number; count: number }> = {};
  
  const ratedItems = userList.filter(item => item.score > 0);
  const userMeanScore = ratedItems.length > 0 
    ? ratedItems.reduce((acc, item) => acc + item.score, 0) / ratedItems.length 
    : 7.0;

  userList.forEach(item => {
    if (item.status === 'plan_to_watch' || item.episodesWatched === 0) return;

    let score = item.score > 0 ? item.score : userMeanScore;
    
    let bonus = 1.0;
    if (item.status === 'completed') bonus = 1.2;
    if (item.status === 'dropped') bonus = 0.5; // harsher penalty for dropping a studio

    const weightedScore = score * bonus;

    item.studios.forEach(studio => {
      if (!studioStats[studio]) {
        studioStats[studio] = { totalScore: 0, count: 0 };
      }
      studioStats[studio].totalScore += weightedScore;
      studioStats[studio].count += 1;
    });
  });

  const affinities: Record<string, number> = {};
  let maxAffinity = 0;

  Object.entries(studioStats).forEach(([studio, stats]) => {
    // Require at least 3 anime from a studio to form an affinity
    if (stats.count >= 3) {
      // Volume bonus maxes out at 15 shows for a studio
      const volumeBonus = Math.min(stats.count / 15, 0.15); 
      const raw = (stats.totalScore / stats.count) / 10 + volumeBonus;
      affinities[studio] = raw;
      if (raw > maxAffinity) maxAffinity = raw;
    }
  });

  // Normalize highest affinity to exactly 1.0
  if (maxAffinity > 0) {
    Object.keys(affinities).forEach(key => {
      // Multiply by 0.8 because studio affinity is inherently weaker than genre affinity
      affinities[key] = Math.min((affinities[key] / maxAffinity) * 0.8, 0.8);
    });
  }

  return affinities;
}
