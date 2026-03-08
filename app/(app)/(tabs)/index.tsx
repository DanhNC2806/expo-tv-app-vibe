import { TVCard } from "@/components/TVCard";
import {
  fetchDiscoverTV,
  fetchTVGenres,
  type TMDBGenre,
  type TMDBTVShow,
} from "@/lib/tmdb";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function TVHomeScreen() {
  const [shows, setShows] = useState<TMDBTVShow[]>([]);
  const [genres, setGenres] = useState<TMDBGenre[]>([]);
  const [selectedGenreId, setSelectedGenreId] = useState<number | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const loadGenres = useCallback(async () => {
    try {
      const data = await fetchTVGenres();
      setGenres(data.genres);
    } catch (e) {
      console.error("Failed to load genres:", e);
    }
  }, []);

  const loadShows = useCallback(async () => {
    try {
      setError(null);
      setLoading(true);
      const data = await fetchDiscoverTV({
        page: 1,
        with_genres: selectedGenreId ? String(selectedGenreId) : undefined,
      });
      setShows(data.results);
    } catch (e) {
      const message =
        e instanceof Error ? e.message : "Failed to load TV shows";
      setError(message);
      setShows([]);
    } finally {
      setLoading(false);
    }
  }, [selectedGenreId]);

  useEffect(() => {
    loadGenres();
  }, [loadGenres]);

  useEffect(() => {
    loadShows();
  }, [loadShows]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadShows();
    setRefreshing(false);
  };

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <View style={styles.headerTitleRow}>
            <Ionicons name="tv-outline" size={26} color="#0a7ea4" />
            <Text style={styles.headerTitle}>TV Shows</Text>
          </View>
          <TouchableOpacity
            onPress={() => router.push("/search")}
            style={styles.searchButton}
          >
            <Ionicons name="search" size={20} color="#374151" />
            <Text style={styles.searchButtonText}>Search</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.headerSubtitle}>Discover shows from TMDB</Text>
      </View>

      {genres.length > 0 && (
        <View style={styles.genreSection}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.genreScroll}
          >
            <TouchableOpacity
              onPress={() => setSelectedGenreId(null)}
              style={[
                styles.genreChip,
                selectedGenreId === null
                  ? styles.genreChipActive
                  : styles.genreChipInactive,
              ]}
            >
              <Text
                style={[
                  styles.genreChipText,
                  selectedGenreId === null
                    ? styles.genreChipTextActive
                    : styles.genreChipTextInactive,
                ]}
              >
                All
              </Text>
            </TouchableOpacity>
            {genres.map((g) => {
              const active = selectedGenreId === g.id;
              return (
                <TouchableOpacity
                  key={g.id}
                  onPress={() => setSelectedGenreId(g.id)}
                  style={[
                    styles.genreChip,
                    active ? styles.genreChipActive : styles.genreChipInactive,
                  ]}
                >
                  <Text
                    style={[
                      styles.genreChipText,
                      active
                        ? styles.genreChipTextActive
                        : styles.genreChipTextInactive,
                    ]}
                  >
                    {g.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      )}

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0a7ea4" />
          <Text style={styles.loadingText}>Loading TV shows...</Text>
        </View>
      ) : (
        <FlatList
          data={shows}
          keyExtractor={(item) => String(item.id)}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={["#0a7ea4"]}
              tintColor="#0a7ea4"
            />
          }
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="tv-outline" size={56} color="#9CA3AF" />
              <Text style={styles.emptyText}>
                {error ?? "No TV shows found"}
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <TVCard
              item={item}
              onPress={() =>
                router.push({
                  pathname: "/tv-detail",
                  params: { id: String(item.id) },
                })
              }
            />
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#F9FAFB" },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  headerTitleRow: { flexDirection: "row", alignItems: "center" },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111827",
    marginLeft: 8,
  },
  searchButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F3F4F6",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  searchButtonText: { color: "#374151", fontWeight: "500", marginLeft: 8 },
  headerSubtitle: { color: "#4B5563", fontSize: 14 },
  genreSection: {
    paddingVertical: 8,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  genreScroll: { paddingHorizontal: 16 },
  genreChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 9999,
  },
  genreChipActive: { backgroundColor: "#0a7ea4" },
  genreChipInactive: { backgroundColor: "#F3F4F6" },
  genreChipText: { fontSize: 14, fontWeight: "500" },
  genreChipTextActive: { color: "#fff" },
  genreChipTextInactive: { color: "#374151" },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 80,
  },
  loadingText: { color: "#6B7280", marginTop: 12 },
  listContent: { padding: 16, paddingBottom: 32 },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 64,
  },
  emptyText: { color: "#4B5563", marginTop: 12, textAlign: "center" },
});
