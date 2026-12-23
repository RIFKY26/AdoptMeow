import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  ConfigBanner,
  EmptyState,
  ErrorState,
  LoadingView,
  RemoteImage,
} from '@/components/adoptmeow/UI';
import { configError } from '@/lib/supabase';
import { getLeaderboard } from '@/services/peringkatService';
import type { LeaderboardEntry } from '@/types/adoptmeow';
import { Colors, Radius, Shadow, Spacing } from '@/constants/theme';

export default function PeringkatScreen() {
  const [rows, setRows] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    if (configError) {
      setLoading(false);
      setRefreshing(false);
      return;
    }
    setError('');
    try {
      setRows(await getLeaderboard());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat peringkat.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) return <LoadingView label="Memuat papan peringkat..." />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <FlatList
      data={rows}
      keyExtractor={(item) => item.id}
      style={{ backgroundColor: Colors.bgMain }}
      contentContainerStyle={styles.list}
      ListHeaderComponent={
        <View style={{ marginBottom: Spacing.md }}>
          <ConfigBanner />
          <View style={styles.banner}>
            <Ionicons name="trophy" size={24} color={Colors.yellow} />
            <Text style={styles.bannerText}>
              Poin otomatis dari Supabase: Donasi (50), Lapor (100), dan Adopsi (150).
            </Text>
          </View>
        </View>
      }
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            void load();
          }}
          colors={[Colors.primary]}
        />
      }
      ListEmptyComponent={
        <EmptyState
          icon="trophy-outline"
          title="Belum ada peringkat"
          subtitle="Mulai berdonasi, melapor, atau mengadopsi untuk mengumpulkan poin!"
        />
      }
      renderItem={({ item }) => {
        const isTop3 = item.rank <= 3;
        return (
          <View style={[styles.card, isTop3 && styles.topCard]}>
            <View style={[styles.rankBadge, isTop3 && { backgroundColor: Colors.yellow }]}>
              <Text style={[styles.rankText, isTop3 && { color: Colors.textDark }]}>
                #{item.rank}
              </Text>
            </View>
            <RemoteImage uri={item.avatar} style={styles.avatar} icon="person" iconSize={20} />
            <View style={{ flex: 1 }}>
              <Text style={styles.name} numberOfLines={1}>{item.nama}</Text>
              <Text style={styles.breakdown}>
                Adopsi {item.poinAdopsi} • Donasi {item.poinDonasi} • Lapor {item.poinLapor}
              </Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.total}>{item.totalPoin}</Text>
              <Text style={styles.ptLabel}>poin</Text>
            </View>
          </View>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl * 2,
    flexGrow: 1,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.white,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.card,
  },
  bannerText: {
    flex: 1,
    fontSize: 13,
    color: Colors.textDark,
    fontWeight: '600',
    lineHeight: 19,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.sm,
    ...Shadow.card,
  },
  topCard: {
    borderColor: Colors.yellow,
  },
  rankBadge: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.bgMain,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankText: {
    fontSize: 13,
    fontWeight: '800',
    color: Colors.textLight,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    overflow: 'hidden',
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textDark,
  },
  breakdown: {
    fontSize: 11,
    color: Colors.textLight,
    marginTop: 2,
  },
  total: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.primaryDark,
  },
  ptLabel: {
    fontSize: 10,
    color: Colors.textLight,
  },
});
