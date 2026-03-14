import type { UserProfile, UserAnimeItem } from '@/api/types';
import { calculateGenreAffinity } from './genreAffinity';
import { calculateStudioAffinity } from './studioAffinity';

/**
 * Normalizes a raw MAL user list into a structured UserProfile
 * containing affinity maps, tolerance metrics, and source preferences.
 */
export function normalizeUserProfile(list: UserAnimeItem[]): UserProfile {
  const completed = list.filter(i => i.status === 'completed');
  const dropped = list.filter(i => i.status === 'dropped');
  const scored = list.filter(i => i.score > 0);

  const overallMeanScore = scored.length > 0 
    ? scored.reduce((acc, i) => acc + i.score, 0) / scored.length 
    : 7.0;

  const genreAffinity = calculateGenreAffinity(list);
  const studioAffinity = calculateStudioAffinity(list);

  // Calculate Source Preference (Manga, Light Novel, Original, etc.)
  const sourceStats: Record<string, { score: number; count: number }> = {};
  list.forEach(item => {
    if (!item.source || item.status === 'plan_to_watch') return;
    
    if (!sourceStats[item.source]) {
      sourceStats[item.source] = { score: 0, count: 0 };
    }
    sourceStats[item.source].score += (item.score > 0 ? item.score : overallMeanScore);
    sourceStats[item.source].count += 1;
  });

  const sourcePreference: Record<string, number> = {};
  Object.entries(sourceStats).forEach(([source, stats]) => {
    if (stats.count >= 5) {
      // Scale 0-1 relative to 10
      sourcePreference[source] = (stats.score / stats.count) / 10;
    }
  });

  // Calculate Episode Tolerance (do they watch long shounen or stick to 12 eps?)
  let totalEp = 0;
  let seriesCount = 0;
  completed.forEach(item => {
    if (item.episodes && item.episodes > 0) {
      totalEp += item.episodes;
      seriesCount++;
    }
  });
  const avgEpisodeTolerance = seriesCount > 0 ? (totalEp / seriesCount) : 12;

  // Completion Rate By Genre
  const compRates: Record<string, number> = {};
  const genreCompletions: Record<string, { done: number; total: number }> = {};
  
  list.forEach(item => {
    if (item.status === 'plan_to_watch') return;
    item.genres.forEach(g => {
      if (!genreCompletions[g]) genreCompletions[g] = { done: 0, total: 0 };
      genreCompletions[g].total++;
      if (item.status === 'completed') genreCompletions[g].done++;
    });
  });

  Object.entries(genreCompletions).forEach(([genre, stats]) => {
    if (stats.total >= 5) {
      compRates[genre] = stats.done / stats.total;
    }
  });

  return {
    genreAffinity,
    studioAffinity,
    sourcePreference,
    avgEpisodeTolerance,
    completionRateByGenre: compRates,
    overallMeanScore,
    totalCompleted: completed.length,
    totalDropped: dropped.length,
  };
}
