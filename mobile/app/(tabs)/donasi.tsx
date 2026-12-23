import React, { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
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
  ProgressBar,
  RemoteImage,
  StatusBadge,
} from '@/components/adoptmeow/UI';
import { configError } from '@/lib/supabase';
import { getCampaigns } from '@/services/donasiService';
import type { DonationCampaign } from '@/types/adoptmeow';
import { Colors, Radius, Shadow, Spacing } from '@/constants/theme';

export default function DonasiScreen() {
  const router = useRouter();
  const [campaigns, setCampaigns] = useState<DonationCampaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadCampaigns = useCallback(async () => {
    if (configError) {
      setLoading(false);
      setRefreshing(false);
      return;
    }
    setError('');
    try {
      setCampaigns(await getCampaigns());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat kampanye donasi.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadCampaigns();
  }, [loadCampaigns]);

  return (
    <View style={styles.container}>
      {loading ? (
        <LoadingView label="Memuat kampanye donasi..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadCampaigns} />
      ) : (
        <FlatList
          data={campaigns}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            <View style={{ marginBottom: Spacing.md }}>
              <ConfigBanner />
              <View style={styles.demoNote}>
                <Ionicons name="information-circle-outline" size={18} color={Colors.secondary} />
                <Text style={styles.demoNoteText}>
                  Mode Simulasi/Demo: transaksi donasi tidak memotong saldo nyata.
                </Text>
              </View>
            </View>
          }
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                void loadCampaigns();
              }}
              colors={[Colors.primary]}
            />
          }
          ListEmptyComponent={
            <EmptyState
              icon="heart-outline"
              title="Belum ada kampanye donasi"
              subtitle="Kampanye donasi dari shelter terverifikasi akan tampil di sini."
            />
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              activeOpacity={0.85}
              onPress={() => router.push({ pathname: '/donasi/[id]', params: { id: String(item.id) } })}
            >
              <RemoteImage uri={item.image} style={styles.image} icon="heart" iconSize={36} />
              <View style={styles.body}>
                <StatusBadge label="Simulasi / Demo" tone="blue" />
                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.shelter}>
                  {item.shelter.name} • {item.shelter.location}
                </Text>
                <Text style={styles.desc} numberOfLines={2}>
                  {item.description}
                </Text>
                <View style={{ marginTop: 8, gap: 6 }}>
                  <ProgressBar percent={item.progress} />
                  <View style={styles.statsRow}>
                    <View>
                      <Text style={styles.raisedLabel}>Terkumpul</Text>
                      <Text style={styles.raisedVal}>{item.terkumpulFormatted}</Text>
                    </View>
                    <View style={{ alignItems: 'flex-end' }}>
                      <Text style={styles.raisedLabel}>Target</Text>
                      <Text style={styles.targetVal}>{item.targetFormatted}</Text>
                    </View>
                  </View>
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
  list: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl * 2,
    flexGrow: 1,
  },
  demoNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.secondaryLight,
    padding: Spacing.md,
    borderRadius: Radius.md,
  },
  demoNoteText: {
    flex: 1,
    fontSize: 12,
    color: Colors.secondary,
    fontWeight: '600',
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
    height: 155,
  },
  body: {
    padding: Spacing.lg,
    gap: 6,
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    color: Colors.textDark,
    marginTop: 2,
  },
  shelter: {
    fontSize: 12,
    color: Colors.textLight,
    fontWeight: '600',
  },
  desc: {
    fontSize: 13,
    color: Colors.textLight,
    lineHeight: 19,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  raisedLabel: {
    fontSize: 11,
    color: Colors.textLight,
  },
  raisedVal: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.primaryDark,
  },
  targetVal: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textDark,
  },
});
