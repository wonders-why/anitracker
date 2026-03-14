/* ============================================
   API Type Definitions for Jikan/MAL
   ============================================ */

// --- Jikan API Response Wrappers ---

export interface JikanResponse<T> {
  data: T;
  pagination?: JikanPagination;
}

export interface JikanPagination {
  last_visible_page: number;
  has_next_page: boolean;
  current_page: number;
  items: {
    count: number;
    total: number;
    per_page: number;
  };
}

// --- Core Anime Type ---

export interface Anime {
  mal_id: number;
  url: string;
  images: AnimeImages;
  trailer: AnimeTrailer;
  approved: boolean;
  titles: AnimeTitle[];
  title: string;
  title_english: string | null;
  title_japanese: string | null;
  type: AnimeType | null;
  source: string | null;
  episodes: number | null;
  status: AnimeStatus | null;
  airing: boolean;
  aired: AnimeAired;
  duration: string | null;
  rating: string | null;
  score: number | null;
  scored_by: number | null;
  rank: number | null;
  popularity: number | null;
  members: number | null;
  favorites: number | null;
  synopsis: string | null;
  background: string | null;
  season: AnimeSeason | null;
  year: number | null;
  broadcast: AnimeBroadcast;
  producers: MalEntity[];
  licensors: MalEntity[];
  studios: MalEntity[];
  genres: MalEntity[];
  explicit_genres: MalEntity[];
  themes: MalEntity[];
  demographics: MalEntity[];
  relations: AnimeRelation[];
  theme: AnimeTheme;
  external: ExternalLink[];
  streaming: ExternalLink[];
}

export interface AnimeImages {
  jpg: ImageSet;
  webp: ImageSet;
}

export interface ImageSet {
  image_url: string;
  small_image_url: string;
  large_image_url: string;
}

export interface AnimeTrailer {
  youtube_id: string | null;
  url: string | null;
  embed_url: string | null;
  images: TrailerImages;
}

export interface TrailerImages {
  image_url: string | null;
  small_image_url: string | null;
  medium_image_url: string | null;
  large_image_url: string | null;
  maximum_image_url: string | null;
}

export interface AnimeTitle {
  type: string;
  title: string;
}

export interface AnimeAired {
  from: string | null;
  to: string | null;
  prop: {
    from: { day: number | null; month: number | null; year: number | null };
    to: { day: number | null; month: number | null; year: number | null };
  };
  string: string | null;
}

export interface AnimeBroadcast {
  day: string | null;
  time: string | null;
  timezone: string | null;
  string: string | null;
}

export interface AnimeRelation {
  relation: string;
  entry: MalEntity[];
}

export interface AnimeTheme {
  openings: string[];
  endings: string[];
}

export interface ExternalLink {
  name: string;
  url: string;
}

export interface MalEntity {
  mal_id: number;
  type: string;
  name: string;
  url: string;
}

// --- Enums ---

export type AnimeType = 'TV' | 'OVA' | 'Movie' | 'Special' | 'ONA' | 'Music' | 'CM' | 'PV' | 'TV Special';
export type AnimeStatus = 'Finished Airing' | 'Currently Airing' | 'Not yet aired';
export type AnimeSeason = 'winter' | 'spring' | 'summer' | 'fall';

export type AnimeTopFilter = 'airing' | 'upcoming' | 'bypopularity' | 'favorite';
export type AnimeTopType = 'tv' | 'movie' | 'ova' | 'special' | 'ona' | 'music' | 'cm' | 'pv' | 'tv_special';

// --- Characters & Staff ---

export interface Character {
  character: {
    mal_id: number;
    url: string;
    images: { jpg: { image_url: string }; webp: { image_url: string } };
    name: string;
  };
  role: string;
  favorites: number;
  voice_actors: VoiceActor[];
}

export interface VoiceActor {
  person: {
    mal_id: number;
    url: string;
    images: { jpg: { image_url: string } };
    name: string;
  };
  language: string;
}

export interface Staff {
  person: {
    mal_id: number;
    url: string;
    images: { jpg: { image_url: string } };
    name: string;
  };
  positions: string[];
}

// --- Reviews ---

export interface Review {
  mal_id: number;
  url: string;
  type: string;
  reactions: {
    overall: number;
    nice: number;
    love_it: number;
    funny: number;
    confusing: number;
    informative: number;
    well_written: number;
    creative: number;
  };
  date: string;
  review: string;
  score: number;
  tags: string[];
  is_spoiler: boolean;
  is_preliminary: boolean;
  episodes_watched: number | null;
  user: {
    username: string;
    url: string;
    images: { jpg: { image_url: string }; webp: { image_url: string } };
  };
}

// --- Recommendations ---

export interface AnimeRecommendation {
  entry: {
    mal_id: number;
    url: string;
    images: AnimeImages;
    title: string;
  };
  url: string;
  votes: number;
}

// --- User Profile ---

export interface MalUserProfile {
  mal_id: number;
  username: string;
  url: string;
  images: { jpg: { image_url: string }; webp: { image_url: string } };
  last_online: string;
  gender: string | null;
  birthday: string | null;
  location: string | null;
  joined: string;
  statistics: {
    anime: {
      days_watched: number;
      mean_score: number;
      watching: number;
      completed: number;
      on_hold: number;
      dropped: number;
      plan_to_watch: number;
      total_entries: number;
      rewatched: number;
      episodes_watched: number;
    };
  };
}

// --- User Anime List ---

export type UserAnimeStatus = 'watching' | 'completed' | 'on_hold' | 'dropped' | 'plan_to_watch';

export interface UserAnimeItem {
  mal_id: number;
  title: string;
  titleEnglish: string | null;
  imageUrl: string;
  type: AnimeType | null;
  episodes: number | null;
  episodesWatched: number;
  score: number;
  status: UserAnimeStatus;
  airing: boolean;
  genres: string[];
  studios: string[];
  source: string | null;
  season: AnimeSeason | null;
  year: number | null;
  startedAt: string | null;
  finishedAt: string | null;
}

// --- Raw Jikan User List Response ---

export interface JikanUserAnimeListItem {
  node?: {
    id: number;
    title: string;
    main_picture?: { medium: string; large: string };
  };
  list_status?: {
    status: string;
    score: number;
    num_episodes_watched: number;
    is_rewatching: boolean;
    updated_at: string;
    start_date?: string;
    finish_date?: string;
  };
  // Jikan v4 format
  entry?: {
    mal_id: number;
    url: string;
    images: AnimeImages;
    title: string;
    title_english: string | null;
    type: AnimeType | null;
    episodes: number | null;
    airing: boolean;
    genres: MalEntity[];
    studios: MalEntity[];
    source: string | null;
    season: AnimeSeason | null;
    year: number | null;
  };
  score?: number;
  episodes_watched?: number;
  watching_status?: number;
  anime_title?: string;
  anime_num_episodes?: number;
  anime_airing_status?: number;
  anime_id?: number;
  anime_studios?: string | null;
  anime_licensors?: string | null;
  anime_url?: string;
  anime_image_path?: string;
  anime_media_type_string?: string;
  anime_mpaa_rating_string?: string;
  is_added_to_list?: boolean;
  is_rewatching?: number;
  num_watched_episodes?: number;
  anime_title_eng?: string;
  anime_season?: { year: number; season: string } | null;
  anime_start_date_string?: string | null;
  anime_end_date_string?: string | null;
  has_episode_video?: boolean;
  has_promotion_video?: boolean;
  has_video?: boolean;
  video_url?: string | null;
  genres?: MalEntity[];
  demographics?: MalEntity[];
  tags?: string;
  rating?: string;
  days_string?: string | null;
  storage_string?: string;
  priority_string?: string;
  start_date_string?: string | null;
  finish_date_string?: string | null;
  created_at?: number;
  updated_at?: number;
}

// --- Search Params ---

export interface AnimeSearchParams {
  q?: string;
  page?: number;
  limit?: number;
  type?: AnimeTopType;
  score?: number;
  min_score?: number;
  max_score?: number;
  status?: 'airing' | 'complete' | 'upcoming';
  rating?: string;
  sfw?: boolean;
  genres?: string;
  genres_exclude?: string;
  order_by?: 'mal_id' | 'title' | 'start_date' | 'end_date' | 'episodes' | 'score' | 'scored_by' | 'rank' | 'popularity' | 'members' | 'favorites';
  sort?: 'desc' | 'asc';
  letter?: string;
  producers?: string;
  start_date?: string;
  end_date?: string;
}

// --- History ---

export interface HistoryItem {
  mal_id: number;
  title: string;
  imageUrl: string;
  visitedAt: number; // timestamp
  status?: UserAnimeStatus;
}

// --- Algorithm Types ---

export interface UserProfile {
  genreAffinity: Record<string, number>;
  studioAffinity: Record<string, number>;
  sourcePreference: Record<string, number>;
  avgEpisodeTolerance: number;
  completionRateByGenre: Record<string, number>;
  overallMeanScore: number;
  totalCompleted: number;
  totalDropped: number;
}

export interface BehaviorProfile {
  isBinger: boolean;
  avgFinishDaysPerGenre: Record<string, number>;
  earlyDropRate: number; // drops within first 3 eps
  genreCompletionRate: Record<string, number>;
  highestRatedGenre: string;
  mostDroppedGenre: string;
}

export interface EnjoymentPrediction {
  enjoymentScore: number; // 0-100
  confidence: 'low' | 'medium' | 'high';
  breakdown: {
    genreMatch: number;
    studioAffinity: number;
    sourceTypeMatch: number;
    communityMatch: number;
  };
}

export interface RecommendedAnime extends Anime {
  recommendationScore: number;
  scoreBreakdown: {
    genreScore: number;
    studioScore: number;
    popularityScore: number;
    ratingScore: number;
    noveltyBonus: number;
  };
}
