import { useFavTV } from "@/hooks/useFavTV";
import type { TMDBTVDetail } from "@/lib/tmdb";
import { fetchTVDetail, getBackdropUri, getPosterUri } from "@/lib/tmdb";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function TVDetailScreen() {
  const params = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const idParam = typeof params.id === "string" ? params.id : undefined;
  const seriesId = idParam ? parseInt(idParam, 10) : NaN;

  const [detail, setDetail] = useState<TMDBTVDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { isFav, loading: favLoading, toggle, isSignedIn } = useFavTV(
    Number.isInteger(seriesId) ? seriesId : 0,
    {
      name: detail?.name ?? undefined,
      poster_path: detail?.poster_path ?? undefined,
    }
  );

  const onFavPress = () => {
    if (!isSignedIn) {
      router.push("/sign-in");
      return;
    }
    toggle();
  };

  useEffect(() => {
    if (!idParam || !Number.isInteger(seriesId)) {
      setLoading(false);
      setError("Missing show id");
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    fetchTVDetail(seriesId)
      .then((data) => {
        if (!cancelled) setDetail(data);
      })
      .catch((e) => {
        if (!cancelled)
          setError(e instanceof Error ? e.message : "Failed to load");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [idParam, seriesId]);

  if (!idParam || !Number.isInteger(seriesId)) {
    return (
      <SafeAreaView style={styles.screen}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
        <View style={styles.missing}>
          <Text style={styles.missingText}>Missing show id</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.screen}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={[styles.backButton, styles.backButtonBg]}
          >
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
        <View style={styles.loading}>
          <ActivityIndicator size="large" color="#0a7ea4" />
          <Text style={styles.loadingText}>Loading details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !detail) {
    return (
      <SafeAreaView style={styles.screen}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={[styles.backButton, styles.backButtonBg]}
          >
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
        <View style={styles.error}>
          <Ionicons name="alert-circle-outline" size={48} color="#DC2626" />
          <Text style={styles.errorText}>
            {error ?? "Failed to load details"}
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  const posterUri = getPosterUri(detail.poster_path, "w342");
  const backdropUri = getBackdropUri(detail.backdrop_path);
  const year = detail.first_air_date
    ? new Date(detail.first_air_date).getFullYear()
    : null;

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={[styles.backButton, styles.backButtonBg]}
        >
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {detail.name}
        </Text>
        <TouchableOpacity
          onPress={onFavPress}
          style={styles.favButton}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        >
          {favLoading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Ionicons
              name={isFav ? "heart" : "heart-outline"}
              size={26}
              color={isFav ? "#ef4444" : "#fff"}
            />
          )}
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {backdropUri ? (
          <Image
            source={{ uri: backdropUri }}
            style={styles.backdrop}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.backdrop} />
        )}

        <View style={styles.content}>
          <View style={styles.posterRow}>
            {posterUri ? (
              <Image
                source={{ uri: posterUri }}
                style={styles.poster}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.posterPlaceholder}>
                <Ionicons name="tv-outline" size={48} color="#9CA3AF" />
              </View>
            )}
            <View style={styles.titleBlock}>
              <Text style={styles.title}>{detail.name}</Text>
              {year != null && <Text style={styles.year}>{year}</Text>}
              {detail.vote_average > 0 && (
                <View style={styles.ratingRow}>
                  <Ionicons name="star" size={18} color="#F59E0B" />
                  <Text style={styles.ratingText}>
                    {detail.vote_average.toFixed(1)}
                    {detail.vote_count > 0 && ` (${detail.vote_count})`}
                  </Text>
                </View>
              )}
              {detail.genres && detail.genres.length > 0 && (
                <View style={styles.genresRow}>
                  {detail.genres.map((g) => (
                    <View key={g.id} style={styles.genreChip}>
                      <Text style={styles.genreChipText}>{g.name}</Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          </View>

          {(detail.number_of_seasons > 0 || detail.number_of_episodes > 0) && (
            <View style={styles.statsRow}>
              {detail.number_of_seasons > 0 && (
                <View style={styles.statItem}>
                  <Ionicons name="layers-outline" size={18} color="#6B7280" />
                  <Text style={styles.statLabel}>
                    {detail.number_of_seasons} season
                    {detail.number_of_seasons !== 1 ? "s" : ""}
                  </Text>
                </View>
              )}
              {detail.number_of_episodes > 0 && (
                <View style={styles.statItem}>
                  <Ionicons name="film-outline" size={18} color="#6B7280" />
                  <Text style={styles.statLabel}>
                    {detail.number_of_episodes} episode
                    {detail.number_of_episodes !== 1 ? "s" : ""}
                  </Text>
                </View>
              )}
            </View>
          )}

          {detail.overview ? (
            <>
              <Text style={styles.overviewTitle}>Overview</Text>
              <Text style={styles.overview}>{detail.overview}</Text>
            </>
          ) : null}

          <View style={styles.metaRow}>
            {detail.first_air_date ? (
              <View style={styles.metaItem}>
                <Ionicons name="calendar-outline" size={16} color="#6B7280" />
                <Text style={styles.metaLabel}>
                  First air: {detail.first_air_date}
                </Text>
              </View>
            ) : null}
            {detail.last_air_date ? (
              <View style={styles.metaItem}>
                <Ionicons name="calendar-outline" size={16} color="#6B7280" />
                <Text style={styles.metaLabel}>
                  Last air: {detail.last_air_date}
                </Text>
              </View>
            ) : null}
            {detail.status ? (
              <View style={styles.metaItem}>
                <Ionicons
                  name="information-circle-outline"
                  size={16}
                  color="#6B7280"
                />
                <Text style={styles.metaLabel}>{detail.status}</Text>
              </View>
            ) : null}
            {detail.original_name && detail.original_name !== detail.name ? (
              <View style={styles.metaItem}>
                <Ionicons name="language-outline" size={16} color="#6B7280" />
                <Text style={styles.metaLabel}>{detail.original_name}</Text>
              </View>
            ) : null}
            {detail.origin_country && detail.origin_country.length > 0 ? (
              <View style={styles.metaItem}>
                <Ionicons name="globe-outline" size={16} color="#6B7280" />
                <Text style={styles.metaLabel}>
                  {detail.origin_country.join(", ")}
                </Text>
              </View>
            ) : null}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F9FAFB" },
  header: {
    position: "absolute",
    top: 70,
    left: 0,
    right: 0,
    zIndex: 10,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  backButton: { marginRight: 12, padding: 4 },
  headerTitle: { flex: 1, fontSize: 18, fontWeight: "600", color: "#fff" },
  favButton: {
    padding: 8,
    minWidth: 42,
    minHeight: 42,
    justifyContent: "center",
    alignItems: "center",
  },
  backButtonBg: {
    backgroundColor: "rgba(0,0,0,0.4)",
    borderRadius: 20,
    padding: 4,
  },
  scroll: { flex: 1 },
  backdrop: { width: "100%", height: 220, backgroundColor: "#1F2937" },
  content: { padding: 16, paddingTop: 12 },
  posterRow: { flexDirection: "row", marginBottom: 16 },
  poster: { width: 120, height: 180, borderRadius: 12 },
  posterPlaceholder: {
    width: 120,
    height: 180,
    borderRadius: 12,
    backgroundColor: "#E5E7EB",
    alignItems: "center",
    justifyContent: "center",
  },
  titleBlock: { flex: 1, marginLeft: 16, justifyContent: "center" },
  title: { fontSize: 22, fontWeight: "700", color: "#111827", marginBottom: 4 },
  year: { fontSize: 15, color: "#6B7280", marginBottom: 6 },
  ratingRow: { flexDirection: "row", alignItems: "center" },
  ratingText: { fontSize: 15, color: "#374151", marginLeft: 6 },
  genresRow: { flexDirection: "row", flexWrap: "wrap", marginTop: 8 },
  genreChip: {
    backgroundColor: "#E5E7EB",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
    marginBottom: 6,
  },
  genreChipText: { fontSize: 13, color: "#374151" },
  overviewTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 8,
    marginTop: 16,
  },
  overview: { fontSize: 15, color: "#4B5563", lineHeight: 22 },
  statsRow: { flexDirection: "row", flexWrap: "wrap", marginTop: 16 },
  statItem: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 16,
    marginBottom: 4,
  },
  statLabel: { fontSize: 14, color: "#6B7280", marginLeft: 6 },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
    flexWrap: "wrap",
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    marginRight: 16,
    marginBottom: 4,
  },
  metaLabel: { fontSize: 13, color: "#6B7280", marginLeft: 4 },
  loading: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  loadingText: { color: "#6B7280", marginTop: 12 },
  error: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  errorText: { color: "#DC2626", textAlign: "center" },
  missing: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  missingText: { color: "#6B7280", textAlign: "center" },
});
