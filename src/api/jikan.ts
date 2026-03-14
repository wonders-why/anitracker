import axios, { type AxiosError } from 'axios';
import type {
  Anime,
  AnimeRecommendation,
  AnimeSearchParams,
  AnimeTopFilter,
  AnimeTopType,
  AnimeSeason,
  Character,
  Staff,
  Review,
  MalUserProfile,
  JikanResponse,
  JikanUserAnimeListItem,
  UserAnimeItem,
  UserAnimeStatus,
  ExternalLink,
} from './types';

// ============================================
// Jikan API Client with Rate Limiting
// ============================================

const JIKAN_BASE = 'https://api.jikan.moe/v4';

const api = axios.create({
  baseURL: JIKAN_BASE,
  timeout: 15000,
});

// --- Rate Limiting (3 requests/sec for Jikan) ---

interface QueueItem {
  resolve: (value: unknown) => void;
  reject: (reason: unknown) => void;
  fn: () => Promise<unknown>;
}

const requestQueue: QueueItem[] = [];
let activeRequests = 0;
const MAX_CONCURRENT = 2;
const REQUEST_INTERVAL = 350; // ~3 req/sec
let lastRequestTime = 0;

function processQueue() {
  if (requestQueue.length === 0 || activeRequests >= MAX_CONCURRENT) return;

  const now = Date.now();
  const timeSinceLastRequest = now - lastRequestTime;
  const delay = timeSinceLastRequest < REQUEST_INTERVAL
    ? REQUEST_INTERVAL - timeSinceLastRequest
    : 0;

  setTimeout(() => {
    if (requestQueue.length === 0) return;
    const item = requestQueue.shift()!;
    activeRequests++;
    lastRequestTime = Date.now();

    item.fn()
      .then(item.resolve)
      .catch(item.reject)
      .finally(() => {
        activeRequests--;
        processQueue();
      });
  }, delay);
}

function throttledRequest<T>(fn: () => Promise<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    requestQueue.push({
      resolve: resolve as (value: unknown) => void,
      reject,
      fn: fn as () => Promise<unknown>,
    });
    processQueue();
  });
}

// --- Error Handling ---

export class JikanError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'JikanError';
    this.status = status;
  }
}

function handleError(error: unknown): never {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<{ message?: string; error?: string }>;
    const status = axiosError.response?.status ?? 500;
    const message = axiosError.response?.data?.message
      || axiosError.response?.data?.error
      || axiosError.message
      || 'Unknown API error';

    if (status === 429) {
      throw new JikanError('Rate limited by Jikan API. Please wait a moment.', 429);
    }
    throw new JikanError(message, status);
  }
  throw error;
}

// --- API Functions ---

/** Get top anime with optional type and filter */
export async function getTopAnime(
  type?: AnimeTopType,
  filter?: AnimeTopFilter,
  page = 1,
  limit = 25
): Promise<JikanResponse<Anime[]>> {
  return throttledRequest(async () => {
    try {
      const params: Record<string, string | number> = { page, limit };
      if (type) params.type = type;
      if (filter) params.filter = filter;
      const { data } = await api.get('/top/anime', { params });
      return data;
    } catch (error) {
      handleError(error);
    }
  });
}

/** Get seasonal anime */
export async function getSeasonalAnime(
  year: number,
  season: AnimeSeason,
  page = 1,
  limit = 25
): Promise<JikanResponse<Anime[]>> {
  return throttledRequest(async () => {
    try {
      const { data } = await api.get(`/seasons/${year}/${season}`, {
        params: { page, limit },
      });
      return data;
    } catch (error) {
      handleError(error);
    }
  });
}

/** Get currently airing anime */
export async function getCurrentSeasonAnime(
  page = 1,
  limit = 25
): Promise<JikanResponse<Anime[]>> {
  return throttledRequest(async () => {
    try {
      const { data } = await api.get('/seasons/now', {
        params: { page, limit },
      });
      return data;
    } catch (error) {
      handleError(error);
    }
  });
}

/** Get upcoming anime */
export async function getUpcomingAnime(
  page = 1,
  limit = 25
): Promise<JikanResponse<Anime[]>> {
  return throttledRequest(async () => {
    try {
      const { data } = await api.get('/seasons/upcoming', {
        params: { page, limit },
      });
      return data;
    } catch (error) {
      handleError(error);
    }
  });
}

/** Get anime by ID */
export async function getAnimeById(id: number): Promise<JikanResponse<Anime>> {
  return throttledRequest(async () => {
    try {
      const { data } = await api.get(`/anime/${id}/full`);
      return data;
    } catch (error) {
      handleError(error);
    }
  });
}

/** Get anime recommendations */
export async function getAnimeRecommendations(
  id: number
): Promise<JikanResponse<AnimeRecommendation[]>> {
  return throttledRequest(async () => {
    try {
      const { data } = await api.get(`/anime/${id}/recommendations`);
      return data;
    } catch (error) {
      handleError(error);
    }
  });
}

/** Get anime characters */
export async function getAnimeCharacters(
  id: number
): Promise<JikanResponse<Character[]>> {
  return throttledRequest(async () => {
    try {
      const { data } = await api.get(`/anime/${id}/characters`);
      return data;
    } catch (error) {
      handleError(error);
    }
  });
}

/** Get anime staff */
export async function getAnimeStaff(
  id: number
): Promise<JikanResponse<Staff[]>> {
  return throttledRequest(async () => {
    try {
      const { data } = await api.get(`/anime/${id}/staff`);
      return data;
    } catch (error) {
      handleError(error);
    }
  });
}

/** Get anime reviews */
export async function getAnimeReviews(
  id: number,
  page = 1
): Promise<JikanResponse<Review[]>> {
  return throttledRequest(async () => {
    try {
      const { data } = await api.get(`/anime/${id}/reviews`, {
        params: { page },
      });
      return data;
    } catch (error) {
      handleError(error);
    }
  });
}

/** Get anime external links */
export async function getAnimeExternal(
  id: number
): Promise<JikanResponse<ExternalLink[]>> {
  return throttledRequest(async () => {
    try {
      const { data } = await api.get(`/anime/${id}/external`);
      return data;
    } catch (error) {
      handleError(error);
    }
  });
}

/** Search anime */
export async function searchAnime(
  params: AnimeSearchParams
): Promise<JikanResponse<Anime[]>> {
  return throttledRequest(async () => {
    try {
      const { data } = await api.get('/anime', { params });
      return data;
    } catch (error) {
      handleError(error);
    }
  });
}

/** Get MAL user profile */
export async function getUserProfile(
  username: string
): Promise<JikanResponse<MalUserProfile>> {
  return throttledRequest(async () => {
    try {
      const { data } = await api.get(`/users/${username}/full`);
      return data;
    } catch (error) {
      handleError(error);
    }
  });
}

/** Get user anime list by status */
export async function getUserAnimeList(
  username: string,
  status?: UserAnimeStatus,
  page = 1
): Promise<JikanResponse<JikanUserAnimeListItem[]>> {
  return throttledRequest(async () => {
    try {
      const params: Record<string, string | number> = { page };
      if (status) params.status = status;
      const { data } = await api.get(`/users/${username}/animelist`, { params });
      return data;
    } catch (error) {
      handleError(error);
    }
  });
}

/** Fetch ALL pages of user anime list */
export async function getUserFullAnimeList(
  username: string,
  status?: UserAnimeStatus
): Promise<UserAnimeItem[]> {
  const allItems: UserAnimeItem[] = [];
  let page = 1;
  let hasNext = true;

  while (hasNext) {
    const response = await getUserAnimeList(username, status, page);
    const normalized = normalizeUserListItems(response.data);
    allItems.push(...normalized);
    hasNext = response.pagination?.has_next_page ?? false;
    page++;
  }

  return allItems;
}

// --- Normalization ---

function mapJikanStatus(status: number | string | undefined): UserAnimeStatus {
  if (typeof status === 'number') {
    const map: Record<number, UserAnimeStatus> = {
      1: 'watching',
      2: 'completed',
      3: 'on_hold',
      4: 'dropped',
      6: 'plan_to_watch',
    };
    return map[status] ?? 'plan_to_watch';
  }
  if (typeof status === 'string') {
    const map: Record<string, UserAnimeStatus> = {
      watching: 'watching',
      completed: 'completed',
      on_hold: 'on_hold',
      dropped: 'dropped',
      plan_to_watch: 'plan_to_watch',
    };
    return map[status] ?? 'plan_to_watch';
  }
  return 'plan_to_watch';
}

function normalizeUserListItems(items: JikanUserAnimeListItem[]): UserAnimeItem[] {
  return items.map((item) => {
    // Jikan v4 format (entry-based)
    if (item.entry) {
      return {
        mal_id: item.entry.mal_id,
        title: item.entry.title,
        titleEnglish: item.entry.title_english,
        imageUrl: item.entry.images?.jpg?.image_url || '',
        type: item.entry.type,
        episodes: item.entry.episodes,
        episodesWatched: item.episodes_watched ?? 0,
        score: item.score ?? 0,
        status: mapJikanStatus(item.watching_status),
        airing: item.entry.airing,
        genres: item.entry.genres?.map((g) => g.name) || [],
        studios: item.entry.studios?.map((s) => s.name) || [],
        source: item.entry.source,
        season: item.entry.season,
        year: item.entry.year,
        startedAt: item.start_date_string || null,
        finishedAt: item.finish_date_string || null,
      };
    }

    // Fallback for older format
    return {
      mal_id: item.anime_id ?? 0,
      title: item.anime_title ?? '',
      titleEnglish: item.anime_title_eng || null,
      imageUrl: item.anime_image_path || '',
      type: (item.anime_media_type_string as UserAnimeItem['type']) || null,
      episodes: item.anime_num_episodes ?? null,
      episodesWatched: item.num_watched_episodes ?? item.episodes_watched ?? 0,
      score: item.score ?? 0,
      status: mapJikanStatus(item.watching_status),
      airing: item.anime_airing_status === 1,
      genres: item.genres?.map((g) => g.name) || [],
      studios: [],
      source: null,
      season: item.anime_season?.season as UserAnimeItem['season'] || null,
      year: item.anime_season?.year || null,
      startedAt: item.start_date_string || null,
      finishedAt: item.finish_date_string || null,
    };
  });
}

/** Get available anime genres */
export async function getAnimeGenres(): Promise<JikanResponse<MalEntity[]>> {
  return throttledRequest(async () => {
    try {
      const { data } = await api.get('/genres/anime');
      return data;
    } catch (error) {
      handleError(error);
    }
  });
}

// Re-export MalEntity type for genre usage
import type { MalEntity } from './types';
