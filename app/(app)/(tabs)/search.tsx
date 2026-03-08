import { TVCard } from "@/components/TVCard";
import { searchTV, type TMDBTVShow } from "@/lib/tmdb";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const DEBOUNCE_MS = 500;

export default function SearchScreen() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<TMDBTVShow[]>([]);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const runSearch = useCallback(async (q: string) => {
    const trimmed = q.trim();
    if (!trimmed) {
      setResults([]);
      return;
    }
    try {
      const data = await searchTV(trimmed, 1);
      setResults(data.results);
    } catch (e) {
      console.error("Search failed:", e);
      setResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const timer = setTimeout(() => {
      runSearch(query);
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [query, runSearch]);

  const showEmpty = !loading && query.trim() === "";
  const showNoResults = !loading && query.trim() !== "" && results.length === 0;

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={styles.backButton}
        >
          <Ionicons name="arrow-back" size={24} color="#374151" />
        </TouchableOpacity>
        <TextInput
          style={styles.input}
          placeholder="Search TV shows..."
          placeholderTextColor="#9CA3AF"
          value={query}
          onChangeText={setQuery}
          autoFocus
          returnKeyType="search"
        />
      </View>

      {showEmpty && (
        <View style={styles.emptyState}>
          <Ionicons name="search-outline" size={64} color="#D1D5DB" />
          <Text style={styles.emptyText}>Type to search TV shows by name</Text>
        </View>
      )}

      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#0a7ea4" />
          <Text style={styles.loadingText}>Searching...</Text>
        </View>
      )}

      {!loading && !showEmpty && (
        <FlatList
          data={results}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            showNoResults ? (
              <View style={styles.emptyState}>
                <Ionicons name="tv-outline" size={56} color="#9CA3AF" />
                <Text style={styles.emptyText}>
                  No shows found for "{query}"
                </Text>
              </View>
            ) : null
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
    paddingVertical: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
    flexDirection: "row",
    alignItems: "center",
  },
  backButton: { marginRight: 12, padding: 4 },
  input: {
    flex: 1,
    backgroundColor: "#F3F4F6",
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
    fontSize: 16,
    color: "#111827",
  },
  listContent: { padding: 16, paddingBottom: 32 },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  emptyText: { color: "#6B7280", marginTop: 16, textAlign: "center" },
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
  },
  loadingText: { color: "#6B7280", marginTop: 12 },
});
