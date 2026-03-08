import { useFavTV } from "@/hooks/useFavTV";
import type { TMDBTVShow } from "@/lib/tmdb";
import { getPosterUri } from "@/lib/tmdb";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React from "react";
import {
  ActivityIndicator,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export interface TVCardProps {
  item: TMDBTVShow;
  onPress?: () => void;
}

export function TVCard({ item, onPress }: TVCardProps) {
  const router = useRouter();
  const posterUri = getPosterUri(item.poster_path);
  const { isFav, loading, toggle, isSignedIn } = useFavTV(item.id, {
    name: item.name,
    poster_path: item.poster_path,
  });

  const onFavPress = () => {
    if (!isSignedIn) {
      router.push("/sign-in");
      return;
    }
    toggle();
  };

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.9} style={styles.card}>
      <View style={styles.row}>
        {posterUri ? (
          <Image
            source={{ uri: posterUri }}
            style={styles.poster}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.posterPlaceholder}>
            <Ionicons name="tv-outline" size={40} color="#9CA3AF" />
          </View>
        )}
        <View style={styles.content}>
          <Text style={styles.title} numberOfLines={2}>
            {item.name}
          </Text>
          {item.first_air_date ? (
            <View style={styles.metaRow}>
              <Ionicons name="calendar-outline" size={14} color="#6B7280" />
              <Text style={styles.metaText}>
                {new Date(item.first_air_date).getFullYear()}
              </Text>
            </View>
          ) : null}
          {item.vote_average > 0 && (
            <View style={styles.metaRow}>
              <Ionicons name="star" size={14} color="#F59E0B" />
              <Text style={styles.metaTextRating}>
                {item.vote_average.toFixed(1)}
              </Text>
            </View>
          )}
          {item.overview ? (
            <Text style={styles.overview} numberOfLines={2}>
              {item.overview}
            </Text>
          ) : null}
        </View>
        <View style={styles.rightBlock}>
          <TouchableOpacity
            onPress={onFavPress}
            style={styles.favButton}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#ef4444" />
            ) : (
              <Ionicons
                name={isFav ? "heart" : "heart-outline"}
                size={22}
                color={isFav ? "#ef4444" : "#6B7280"}
              />
            )}
          </TouchableOpacity>
          <View style={styles.chevron}>
            <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    marginBottom: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  row: { flexDirection: "row" },
  poster: { width: 112, height: 160 },
  posterPlaceholder: {
    width: 112,
    height: 160,
    backgroundColor: "#E5E7EB",
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
    padding: 12,
    justifyContent: "space-between",
  },
  title: { fontSize: 16, fontWeight: "700", color: "#111827" },
  metaRow: { flexDirection: "row", alignItems: "center" },
  metaText: { color: "#6B7280", fontSize: 14, marginLeft: 4 },
  metaTextRating: { color: "#374151", fontSize: 14, marginLeft: 4 },
  overview: { color: "#4B5563", fontSize: 12, marginTop: 4 },
  rightBlock: { flexDirection: "row", alignItems: "center", paddingRight: 4 },
  favButton: {
    padding: 6,
    marginRight: 4,
    justifyContent: "center",
    alignItems: "center",
    minWidth: 34,
    minHeight: 34,
  },
  chevron: { justifyContent: "center", paddingRight: 4 },
});
