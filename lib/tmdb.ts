/**
 * TMDB API types and helpers for TV discover and genre list.
 * API: https://api.themoviedb.org/3/discover/tv, https://api.themoviedb.org/3/genre/tv/list
 */

export interface TMDBTVShow {
  id: number;
  name: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  vote_count: number;
  first_air_date: string;
  genre_ids: number[];
  original_name?: string;
  origin_country?: string[];
  popularity?: number;
}

export interface TMDBDiscoverTVResponse {
  page: number;
  results: TMDBTVShow[];
  total_pages: number;
  total_results: number;
}

export interface TMDBGenre {
  id: number;
  name: string;
}

export interface TMDBGenreListResponse {
  genres: TMDBGenre[];
}

const TMDB_BASE = "https://api.themoviedb.org/3";
const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";

export function getTMDBApiKey(): string {
  const key = process.env.EXPO_PUBLIC_TMDB_API_KEY;
  if (!key) {
    throw new Error(
      "Missing EXPO_PUBLIC_TMDB_API_KEY. Get a key at https://www.themoviedb.org/settings/api"
    );
  }
  return key;
}

export function getPosterUri(path: string | null, size: "w154" | "w342" | "w500" = "w342"): string | null {
  if (!path) return null;
  return `${TMDB_IMAGE_BASE}/${size}${path}`;
}

export function getBackdropUri(path: string | null, size: "w300" | "w780" | "w1280" = "w780"): string | null {
  if (!path) return null;
  return `${TMDB_IMAGE_BASE}/${size}${path}`;
}

export async function fetchDiscoverTV(params: {
  page?: number;
  with_genres?: string;
  sort_by?: string;
}): Promise<TMDBDiscoverTVResponse> {
  const apiKey = getTMDBApiKey();
  const searchParams = new URLSearchParams({
    api_key: apiKey,
    language: "en-US",
    ...(params.page && { page: String(params.page) }),
    ...(params.with_genres && { with_genres: params.with_genres }),
    ...(params.sort_by && { sort_by: params.sort_by }),
  });
  const res = await fetch(`${TMDB_BASE}/discover/tv?${searchParams}`);
  if (!res.ok) throw new Error(`TMDB discover/tv failed: ${res.status}`);
  return res.json();
}

export async function fetchTVGenres(): Promise<TMDBGenreListResponse> {
  const apiKey = getTMDBApiKey();
  const res = await fetch(`${TMDB_BASE}/genre/tv/list?api_key=${apiKey}&language=en-US`);
  if (!res.ok) throw new Error(`TMDB genre/tv/list failed: ${res.status}`);
  return res.json();
}

export interface TMDBSearchTVResponse {
  page: number;
  results: TMDBTVShow[];
  total_pages: number;
  total_results: number;
}

export async function searchTV(query: string, page = 1): Promise<TMDBSearchTVResponse> {
  const apiKey = getTMDBApiKey();
  const searchParams = new URLSearchParams({
    api_key: apiKey,
    language: "en-US",
    query: query.trim(),
    page: String(page),
  });
  const res = await fetch(`${TMDB_BASE}/search/tv?${searchParams}`);
  if (!res.ok) throw new Error(`TMDB search/tv failed: ${res.status}`);
  return res.json();
}

export interface TMDBTVDetailGenre {
  id: number;
  name: string;
}

export interface TMDBTVDetail {
  id: number;
  name: string;
  overview: string | null;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  vote_count: number;
  first_air_date: string | null;
  last_air_date: string | null;
  number_of_seasons: number;
  number_of_episodes: number;
  genres: TMDBTVDetailGenre[];
  status: string;
  original_name?: string;
  origin_country?: string[];
  homepage?: string | null;
}

export async function fetchTVDetail(seriesId: number): Promise<TMDBTVDetail> {
  const apiKey = getTMDBApiKey();
  const res = await fetch(
    `${TMDB_BASE}/tv/${seriesId}?api_key=${apiKey}&language=en-US`
  );
  if (!res.ok) throw new Error(`TMDB tv/${seriesId} failed: ${res.status}`);
  return res.json();
}
