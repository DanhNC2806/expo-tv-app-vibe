import { useAuth, useUser } from "@clerk/clerk-expo";
import { useCallback, useEffect, useState } from "react";
import { useSupabase } from "@/lib/supabase";

export interface UseFavTVOptions {
  name?: string | null;
  poster_path?: string | null;
}

export function useFavTV(tmdbId: number, options: UseFavTVOptions = {}) {
  const supabase = useSupabase();
  const { isSignedIn } = useAuth();
  const { user } = useUser();
  const [isFav, setIsFav] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checkLoading, setCheckLoading] = useState(true);

  const checkFav = useCallback(async () => {
    if (!isSignedIn || !tmdbId) {
      setCheckLoading(false);
      return;
    }
    setCheckLoading(true);
    const { data } = await supabase
      .from("fav_tv")
      .select("id")
      .eq("tmdb_id", tmdbId)
      .maybeSingle();
    setIsFav(!!data);
    setCheckLoading(false);
  }, [supabase, tmdbId, isSignedIn]);

  useEffect(() => {
    checkFav();
  }, [checkFav]);

  const addToFav = useCallback(async () => {
    if (!isSignedIn || !user?.id || !tmdbId) return;
    setLoading(true);
    const { error } = await supabase.from("fav_tv").insert({
      user_id: user.id,
      tmdb_id: tmdbId,
      name: options.name ?? null,
      poster_path: options.poster_path ?? null,
    });
    if (!error) setIsFav(true);
    setLoading(false);
  }, [supabase, user?.id, tmdbId, isSignedIn, options.name, options.poster_path]);

  const removeFromFav = useCallback(async () => {
    if (!isSignedIn || !tmdbId) return;
    setLoading(true);
    const { error } = await supabase
      .from("fav_tv")
      .delete()
      .eq("tmdb_id", tmdbId);
    if (!error) setIsFav(false);
    setLoading(false);
  }, [supabase, tmdbId, isSignedIn]);

  const toggle = useCallback(async () => {
    if (!isSignedIn) return;
    if (isFav) await removeFromFav();
    else await addToFav();
  }, [isSignedIn, isFav, addToFav, removeFromFav]);

  return {
    isFav,
    loading: checkLoading || loading,
    toggle,
    isSignedIn,
  };
}
