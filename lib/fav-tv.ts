/**
 * Types for fav_tv table (Supabase). RLS ensures users only see/edit their own rows.
 */
export interface FavTVRow {
  id: string;
  user_id: string;
  tmdb_id: number;
  name: string | null;
  poster_path: string | null;
  created_at: string;
}

export interface FavTVInsert {
  user_id: string;
  tmdb_id: number;
  name?: string | null;
  poster_path?: string | null;
}
