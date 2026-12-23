import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  ErrorState,
  LoadingView,
  PrimaryButton,
  ProgressBar,
  RemoteImage,
  StatusBadge,
} from '@/components/adoptmeow/UI';
import { useAuth } from '@/contexts/AuthContext';
import { formatRupiah, getCampaign, getDonors } from '@/services/donasiService';
import type { DonationCampaign, DonorItem } from '@/types/adoptmeow';
import { Colors, Radius, Shadow, Spacing } from '@/constants/theme';

export default function DonasiDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { isLoggedIn } = useAuth();
  const campaignId = Number(id);

  const [campaign, setCampaign] = useState<DonationCampaign | null>(null);
  const [donors, setDonors] = useState<DonorItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      const [c, d] = await Promise.all([
        getCampaign(campaignId),
        getDonors(campaignId).catch(() => []),
      ]);
      setCampaign(c);
      setDonors(d);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat kampanye.');
    } finally {
      setLoading(false);
    }
  }, [campaignId]);

  useEffect(() => {
    void load();
  }, [load]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  if (loading) return <LoadingView label="Memuat detail donasi..." />;
  if (error || !campaign) return <ErrorState message={error || 'Kampanye tidak ditemukan.'} onRetry={load} />;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <RemoteImage uri={campaign.image} style={styles.heroImg} icon="heart" iconSize={48} />

      <View style={styles.card}>
        <StatusBadge label="Simulasi / Demo" tone="blue" />
        <Text style={styles.title}>{campaign.title}</Text>
        <View style={styles.shelterRow}>
          <Ionicons name="home-outline" size={16} color={Colors.primary} />
          <Text style={styles.shelterText}>
            {campaign.shelter.name} • {campaign.shelter.location}
          </Text>
        </View>

        <View style={{ marginVertical: Spacing.md, gap: 6 }}>
          <ProgressBar percent={campaign.progress} />
          <View style={styles.statsRow}>
            <Text style={styles.raised}>{campaign.terkumpulFormatted}</Text>
            <Text style={styles.target}>Target {campaign.targetFormatted}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Deskripsi Kampanye</Text>
        <Text style={styles.desc}>{campaign.description}</Text>

        <PrimaryButton
          title={isLoggedIn ? 'Donasi Sekarang (Simulasi)' : 'Masuk untuk Berdonasi'}
          onPress={() => {
            if (!isLoggedIn) {
              router.push('/auth/pilih-login');
              return;
            }
            router.push({ pathname: '/donasi/bayar/[id]', params: { id: String(campaign.id) } });
          }}
          style={{ marginTop: Spacing.lg }}
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Donatur Terbaru ({donors.length})</Text>
        {donors.length === 0 ? (
          <Text style={styles.emptyDonor}>Belum ada donatur tercatat. Jadilah yang pertama!</Text>
        ) : (
          donors.map((d) => (
            <View key={d.id} style={styles.donorRow}>
              <View style={styles.donorIcon}>
                <Ionicons name="person" size={16} color={Colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.donorName}>{d.nama}</Text>
                <Text style={styles.donorDate}>
                  {new Date(d.waktu).toLocaleDateString('id-ID', { dateStyle: 'medium' })}
                </Text>
              </View>
              <Text style={styles.donorAmt}>{formatRupiah(d.nominal)}</Text>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingBottom: Spacing.xxl * 2,
    backgroundColor: Colors.bgMain,
  },
  heroImg: {
    width: '100%',
    height: 220,
  },
  card: {
    backgroundColor: Colors.white,
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.md,
    borderRadius: Radius.lg,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.card,
  },
  title: {
    fontSize: 21,
    fontWeight: '800',
    color: Colors.textDark,
    marginTop: Spacing.sm,
  },
  shelterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6,
  },
  shelterText: {
    fontSize: 13,
    color: Colors.textLight,
    fontWeight: '600',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  raised: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.primaryDark,
  },
  target: {
    fontSize: 12,
    color: Colors.textLight,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textDark,
    marginBottom: 8,
  },
  desc: {
    fontSize: 14,
    color: Colors.textLight,
    lineHeight: 21,
  },
  emptyDonor: {
    fontSize: 13,
    color: Colors.textLight,
  },
  donorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  donorIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  donorName: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textDark,
  },
  donorDate: {
    fontSize: 11,
    color: Colors.textLight,
  },
  donorAmt: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primaryDark,
  },
});
