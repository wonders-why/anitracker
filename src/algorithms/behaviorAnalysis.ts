import type { UserAnimeItem, BehaviorProfile } from '@/api/types';

export function analyzeBehavior(userList: UserAnimeItem[]): BehaviorProfile {
  let earlyDrops = 0;
  let totalDrops = 0;
  let totalFinished = 0;

  const genreAttempts: Record<string, number> = {};
  const genreCompletions: Record<string, number> = {};
  
  // Time analysis data
  const daysToFinish: number[] = [];
  const genreDaysToFinish: Record<string, number[]> = {};

  userList.forEach(item => {
    // Calculate Genre Completion Rates
    if (item.status !== 'plan_to_watch') {
      item.genres.forEach(g => {
        genreAttempts[g] = (genreAttempts[g] || 0) + 1;
        if (item.status === 'completed') {
          genreCompletions[g] = (genreCompletions[g] || 0) + 1;
        }
      });
    }

    // Drop analysis
    if (item.status === 'dropped') {
      totalDrops++;
      if (item.episodesWatched > 0 && item.episodesWatched <= 3) {
        earlyDrops++;
      }
    }

    // Completion analysis
    if (item.status === 'completed') {
      totalFinished++;
      
      // Calculate watch duration if dates exist
      if (item.startedAt && item.finishedAt) {
        const start = new Date(item.startedAt).getTime();
        const end = new Date(item.finishedAt).getTime();
        if (end >= start) {
          const days = (end - start) / (1000 * 60 * 60 * 24);
          
          // Only count realistic times (under 1 year)
          if (days >= 0 && days < 365) {
            // Normalize by episode count for standard metric (days per 12-ep cour)
            if (item.episodes && item.episodes > 0) {
              const normalizedTo12Ep = (days / item.episodes) * 12;
              daysToFinish.push(normalizedTo12Ep);
              
              item.genres.forEach(g => {
                if (!genreDaysToFinish[g]) genreDaysToFinish[g] = [];
                genreDaysToFinish[g].push(normalizedTo12Ep);
              });
            }
          }
        }
      }
    }
  });

  // Calculate Binger Status
  // Average standard format (12 eps) watch time under 4 days = Binger
  let isBinger = false;
  if (daysToFinish.length > 5) {
    const avgDays = daysToFinish.reduce((a, b) => a + b, 0) / daysToFinish.length;
    isBinger = avgDays <= 4.0;
  }

  // Calculate Genre Completion Rate
  const genreCompletionRate: Record<string, number> = {};
  let mostDroppedGenre = 'Unknown';
  let highestDropCount = 0;

  Object.entries(genreAttempts).forEach(([genre, attempts]) => {
    if (attempts >= 5) { // Needs statistically relevant sample size
      const completions = genreCompletions[genre] || 0;
      genreCompletionRate[genre] = completions / attempts;
      
      const drops = attempts - completions;
      if (drops > highestDropCount) {
        highestDropCount = drops;
        mostDroppedGenre = genre;
      }
    }
  });

  // Highest Rated Genre
  let highestRatedGenre = 'Unknown';
  if (userList.length > 0) {
    const fromAffinity = calculateBaseGenreScore(userList);
    highestRatedGenre = fromAffinity || 'Unknown';
  }

  // Avg Finish Days Per Genre
  const avgFinishDaysPerGenre: Record<string, number> = {};
  Object.entries(genreDaysToFinish).forEach(([genre, daysArray]) => {
    if (daysArray.length >= 3) {
      avgFinishDaysPerGenre[genre] = daysArray.reduce((a, b) => a + b, 0) / daysArray.length;
    }
  });

  const earlyDropRate = totalDrops > 0 ? (earlyDrops / totalDrops) : 0;

  return {
    isBinger,
    avgFinishDaysPerGenre,
    earlyDropRate,
    genreCompletionRate,
    highestRatedGenre,
    mostDroppedGenre
  };
}

// Helper to find raw highest rated genre for the behavior profile text
function calculateBaseGenreScore(userList: UserAnimeItem[]): string | null {
  const scores: Record<string, number[]> = {};
  userList.forEach(item => {
    if (item.score > 0) {
      item.genres.forEach(g => {
        if (!scores[g]) scores[g] = [];
        scores[g].push(item.score);
      });
    }
  });

  let bestGenre = null;
  let bestScore = 0;

  Object.entries(scores).forEach(([genre, scoreArray]) => {
    if (scoreArray.length >= 3) { // Min 3 to count as "highest rated genre"
      const avg = scoreArray.reduce((a, b) => a + b, 0) / scoreArray.length;
      if (avg > bestScore) {
        bestScore = avg;
        bestGenre = genre;
      }
    }
  });

  return bestGenre;
}
