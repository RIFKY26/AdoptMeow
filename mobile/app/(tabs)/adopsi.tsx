import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  ConfigBanner,
  EmptyState,
  ErrorState,
  LoadingView,
  RemoteImage,
  StatusBadge,
  statusTone,
} from '@/components/adoptmeow/UI';
import { configError } from '@/lib/supabase';
import { getCats } from '@/services/kucingService';
import type { AdoptCat } from '@/types/adoptmeow';
import { Colors, Radius, Shadow, Spacing } from '@/constants/theme';

export default function AdopsiScreen() {
  const router = useRouter();
  const [cats, setCats] = useState<AdoptCat[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [selectedBreed, setSelectedBreed] = useState('Semua');

  const loadCats = useCallback(async () => {
    if (configError) {
      setLoading(false);
      setRefreshing(false);
      return;
    }
    setError('');
    try {
      setCats(await getCats());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat daftar adopsi.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadCats();
  }, [loadCats]);

  const breeds = useMemo(() => {
    const unique = Array.from(new Set(cats.map((c) => c.breed).filter(Boolean)));
    return ['Semua', ...unique];
  }, [cats]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return cats.filter((c) => {
      const matchBreed = selectedBreed === 'Semua' || c.breed === selectedBreed;
      const matchQuery =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.breed.toLowerCase().includes(q) ||
        c.shelter.location.toLowerCase().includes(q);
      return matchBreed && matchQuery;
    });
  }, [cats, query, selectedBreed]);

  return (
    <View style={styles.container}>
      <View style={styles.topArea}>
        <ConfigBanner />
        <View style={styles.searchBox}>
          <Ionicons name="search" size={18} color={Colors.textLight} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Cari nama kucing, ras, atau lokasi..."
            placeholderTextColor={Colors.textLight}
            style={styles.searchInput}
          />
          {query ? (
            <TouchableOpacity onPress={() => setQuery('')}>
              <Ionicons name="close-circle" size={18} color={Colors.textLight} />
            </TouchableOpacity>
          ) : null}
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsRow}>
          {breeds.map((b) => {
            const active = selectedBreed === b;
            return (
              <TouchableOpacity
                key={b}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => setSelectedBreed(b)}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{b}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {loading ? (
        <LoadingView label="Memuat kucing siap adopsi..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadCats} />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                void loadCats();
              }}
              colors={[Colors.primary]}
            />
          }
          ListEmptyComponent={
            <EmptyState
              icon="paw-outline"
              title="Tidak ada kucing ditemukan"
              subtitle="Coba ubah kata kunci pencarian atau pilih filter ras lain."
            />
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              activeOpacity={0.85}
              onPress={() => router.push({ pathname: '/adopsi/[id]', params: { id: String(item.id) } })}
            >
              <RemoteImage uri={item.image} style={styles.image} icon="paw" iconSize={36} />
              <View style={styles.body}>
                <View style={styles.rowBetween}>
                  <Text style={styles.name}>{item.name}</Text>
                  <StatusBadge label={item.health} tone={statusTone(item.health)} />
                </View>
                <Text style={styles.meta}>
                  {item.breed} • {item.gender} • {item.age}
                </Text>
                <Text style={styles.desc} numberOfLines={2}>
                  {item.description}
                </Text>
                <View style={styles.footer}>
                  <Ionicons name="home-outline" size={14} color={Colors.primary} />
                  <Text style={styles.shelterText} numberOfLines={1}>
                    {item.shelter.name} • {item.shelter.location}
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bgMain,
  },
  topArea: {
    backgroundColor: Colors.white,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bgMain,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    gap: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: Colors.textDark,
  },
  chipsRow: {
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: Radius.pill,
    backgroundColor: Colors.bgMain,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  chipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textDark,
  },
  chipTextActive: {
    color: Colors.white,
  },
  list: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl * 2,
    flexGrow: 1,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.lg,
    ...Shadow.card,
  },
  image: {
    width: '100%',
    height: 170,
  },
  body: {
    padding: Spacing.lg,
    gap: 6,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  name: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.textDark,
    flex: 1,
  },
  meta: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.secondary,
  },
  desc: {
    fontSize: 13,
    color: Colors.textLight,
    lineHeight: 19,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  shelterText: {
    fontSize: 12,
    color: Colors.textDark,
    flex: 1,
  },
});
