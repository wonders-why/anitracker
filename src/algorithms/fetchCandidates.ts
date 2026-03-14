import type { Anime } from '@/api/types';
import { getTopAnime, getSeasonalAnime, getCurrentSeasonAnime } from '@/api/jikan';

export async function fetchCandidates(excludeIds: Set<number>, targetCount = 100): Promise<Anime[]> {
  const candidates = new Map<number, Anime>();
  const currentYear = new Date().getFullYear();

  // Try fetching broadly from multiple buckets to get a diverse candidate pool
  try {
    // 1. Top Airing (hype factor)
    const topAiring = await getTopAnime(undefined, 'airing', 1, 25);
    topAiring.data.forEach(a => {
      if (!excludeIds.has(a.mal_id)) candidates.set(a.mal_id, a);
    });

    if (candidates.size >= targetCount) return Array.from(candidates.values());

    // 2. All-Time Popular
    const topPopular = await getTopAnime(undefined, 'bypopularity', 1, 25);
    topPopular.data.forEach(a => {
      if (!excludeIds.has(a.mal_id)) candidates.set(a.mal_id, a);
    });

    if (candidates.size >= targetCount) return Array.from(candidates.values());

    // 3. Current Season
    const currentSeason = await getCurrentSeasonAnime(1, 25);
    currentSeason.data.forEach(a => {
      if (!excludeIds.has(a.mal_id)) candidates.set(a.mal_id, a);
    });

    if (candidates.size >= targetCount) return Array.from(candidates.values());

    // 4. Highly Rated All-Time
    const topRated = await getTopAnime(undefined, undefined, 1, 25);
    topRated.data.forEach(a => {
      if (!excludeIds.has(a.mal_id)) candidates.set(a.mal_id, a);
    });

    if (candidates.size >= targetCount) return Array.from(candidates.values());

    // 5. Previous Season Fallback
    const prevYear = currentYear - 1;
    const prevSeason = await getSeasonalAnime(prevYear, 'fall', 1, 25);
    prevSeason.data.forEach(a => {
      if (!excludeIds.has(a.mal_id)) candidates.set(a.mal_id, a);
    });

  } catch (error) {
    console.error('Failed to fetch full candidate pool:', error);
  }

  return Array.from(candidates.values());
}
