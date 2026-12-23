import React, { useCallback, useEffect, useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  ConfigBanner,
  ErrorState,
  LoadingView,
  ProgressBar,
  RemoteImage,
  StatusBadge,
  statusTone,
} from '@/components/adoptmeow/UI';
import { useAuth } from '@/contexts/AuthContext';
import { getCats } from '@/services/kucingService';
import { getCampaigns } from '@/services/donasiService';
import { getLatestApplication, type LatestApplicationRow } from '@/services/adopsiService';
import { getLatestReport } from '@/services/laporService';
import type { AdoptCat, DonationCampaign, ReportItem } from '@/types/adoptmeow';
import { Colors, Radius, Shadow, Spacing } from '@/constants/theme';

export default function HomeScreen() {
  const router = useRouter();
  const { user, isLoggedIn, displayName, configError } = useAuth();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [cats, setCats] = useState<AdoptCat[]>([]);
  const [campaigns, setCampaigns] = useState<DonationCampaign[]>([]);
  const [latestApp, setLatestApp] = useState<LatestApplicationRow | null>(null);
  const [latestReport, setLatestReport] = useState<ReportItem | null>(null);

  const loadData = useCallback(async () => {
    if (configError) {
      setLoading(false);
      setRefreshing(false);
      return;
    }
    setError('');
    try {
      const [catList, campList] = await Promise.all([getCats(), getCampaigns()]);
      setCats(catList.slice(0, 4));
      setCampaigns(campList.slice(0, 3));

      if (user) {
        const [app, rep] = await Promise.all([
          getLatestApplication(user.id).catch(() => null),
          getLatestReport(user.id).catch(() => null),
        ]);
        setLatestApp(app);
        setLatestReport(rep);
      } else {
        setLatestApp(null);
        setLatestReport(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat beranda.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user, configError]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const quickActions = [
    { label: 'Adopsi', icon: 'paw-outline' as const, color: Colors.primary, bg: Colors.primaryLight, onPress: () => router.push('/(tabs)/adopsi') },
    { label: 'Donasi', icon: 'heart-outline' as const, color: Colors.danger, bg: Colors.dangerLight, onPress: () => router.push('/(tabs)/donasi') },
    { label: 'Lapor', icon: 'flag-outline' as const, color: '#D97706', bg: Colors.yellowLight, onPress: () => router.push('/lapor/baru') },
    { label: 'Rawat', icon: 'medkit-outline' as const, color: Colors.secondary, bg: Colors.secondaryLight, onPress: () => router.push('/rawat') },
    { label: 'Peringkat', icon: 'trophy-outline' as const, color: '#7C3AED', bg: '#F3E8FF', onPress: () => router.push('/peringkat') },
  ];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        contentContainerStyle={styles.container}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              void loadData();
            }}
            colors={[Colors.primary]}
          />
        }
      >
        <ConfigBanner />

        {/* Header */}
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.greeting}>
              {isLoggedIn ? `Halo, ${displayName || 'Sahabat Meow'}!` : 'Selamat Datang di AdoptMeow'}
            </Text>
            <Text style={styles.subGreeting}>
              {isLoggedIn
                ? 'Yuk bantu kucing hari ini bersama komunitas.'
                : 'Adopsi, donasi, lapor, dan rawat kucing dalam satu aplikasi.'}
            </Text>
          </View>
          {!isLoggedIn ? (
            <TouchableOpacity
              style={styles.loginChip}
              onPress={() => router.push('/auth/pilih-login')}
            >
              <Text style={styles.loginChipText}>Masuk</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.avatarBtn}
              onPress={() => router.push('/(tabs)/profil')}
            >
              <Ionicons name="person" size={20} color={Colors.primary} />
            </TouchableOpacity>
          )}
        </View>

        {/* Quick Actions */}
        <View style={styles.quickRow}>
          {quickActions.map((item) => (
            <TouchableOpacity key={item.label} style={styles.quickItem} onPress={item.onPress} activeOpacity={0.8}>
              <View style={[styles.quickIcon, { backgroundColor: item.bg }]}>
                <Ionicons name={item.icon} size={22} color={item.color} />
              </View>
              <Text style={styles.quickLabel}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Status Terakhir untuk user login */}
        {isLoggedIn && (latestApp || latestReport) ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Aktivitas Terakhir Kamu</Text>
            {latestApp ? (
              <View style={styles.statusCard}>
                <View style={styles.statusHeader}>
                  <Ionicons name="paw" size={18} color={Colors.primary} />
                  <Text style={styles.statusCardTitle}>Pengajuan Adopsi: {latestApp.adopsi?.headline ?? '-'}</Text>
                </View>
                <StatusBadge label={latestApp.status} tone={statusTone(latestApp.status)} />
              </View>
            ) : null}
            {latestReport ? (
              <View style={styles.statusCard}>
                <View style={styles.statusHeader}>
                  <Ionicons name="flag" size={18} color={Colors.yellow} />
                  <Text style={styles.statusCardTitle} numberOfLines={1}>Laporan: {latestReport.headline}</Text>
                </View>
                <StatusBadge label={latestReport.status} tone={statusTone(latestReport.status)} />
              </View>
            ) : null}
          </View>
        ) : null}

        {loading ? (
          <LoadingView label="Memuat data AdoptMeow..." />
        ) : error ? (
          <ErrorState message={error} onRetry={loadData} />
        ) : (
          <>
            {/* Kucing Siap Adopsi */}
            <View style={styles.section}>
              <View style={styles.sectionRow}>
                <Text style={styles.sectionTitle}>Siap Diadopsi</Text>
                <TouchableOpacity onPress={() => router.push('/(tabs)/adopsi')}>
                  <Text style={styles.seeAll}>Lihat Semua</Text>
                </TouchableOpacity>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.hScroll}>
                {cats.map((cat) => (
                  <TouchableOpacity
                    key={cat.id}
                    style={styles.catCard}
                    activeOpacity={0.85}
                    onPress={() => router.push({ pathname: '/adopsi/[id]', params: { id: String(cat.id) } })}
                  >
                    <RemoteImage uri={cat.image} style={styles.catImg} icon="paw" iconSize={32} />
                    <View style={styles.catBody}>
                      <Text style={styles.catName} numberOfLines={1}>{cat.name}</Text>
                      <Text style={styles.catMeta} numberOfLines={1}>
                        {cat.breed} • {cat.age}
                      </Text>
                      <View style={styles.locRow}>
                        <Ionicons name="location-outline" size={12} color={Colors.textLight} />
                        <Text style={styles.locText} numberOfLines={1}>{cat.shelter.location}</Text>
                      </View>
                    </View>
                  </TouchableOpacity>
                ))}
                {cats.length === 0 ? (
                  <View style={styles.emptyMini}>
                    <Text style={styles.catMeta}>Belum ada kucing tersedia.</Text>
                  </View>
                ) : null}
              </ScrollView>
            </View>

            {/* Kampanye Donasi */}
            <View style={styles.section}>
              <View style={styles.sectionRow}>
                <Text style={styles.sectionTitle}>Kampanye Donasi</Text>
                <TouchableOpacity onPress={() => router.push('/(tabs)/donasi')}>
                  <Text style={styles.seeAll}>Lihat Semua</Text>
                </TouchableOpacity>
              </View>
              {campaigns.map((camp) => (
                <TouchableOpacity
                  key={camp.id}
                  style={styles.campCard}
                  activeOpacity={0.85}
                  onPress={() => router.push({ pathname: '/donasi/[id]', params: { id: String(camp.id) } })}
                >
                  <RemoteImage uri={camp.image} style={styles.campImg} icon="heart" iconSize={26} />
                  <View style={styles.campBody}>
                    <Text style={styles.campTitle} numberOfLines={2}>{camp.title}</Text>
                    <Text style={styles.campShelter} numberOfLines={1}>{camp.shelter.name}</Text>
                    <ProgressBar percent={camp.progress} />
                    <View style={styles.campFooter}>
                      <Text style={styles.campRaised}>{camp.terkumpulFormatted}</Text>
                      <Text style={styles.campTarget}>dari {camp.targetFormatted}</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              ))}
              {campaigns.length === 0 ? (
                <View style={styles.emptyMini}>
                  <Text style={styles.catMeta}>Belum ada kampanye donasi.</Text>
                </View>
              ) : null}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.bgMain,
  },
  container: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl * 2,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  greeting: {
    fontSize: 21,
    fontWeight: '800',
    color: Colors.textDark,
  },
  subGreeting: {
    fontSize: 13,
    color: Colors.textLight,
    marginTop: 2,
  },
  loginChip: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.lg,
    paddingVertical: 9,
    borderRadius: Radius.pill,
  },
  loginChipText: {
    color: Colors.white,
    fontWeight: '700',
    fontSize: 13,
  },
  avatarBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginBottom: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.card,
  },
  quickItem: {
    alignItems: 'center',
    flex: 1,
  },
  quickIcon: {
    width: 46,
    height: 46,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  quickLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textDark,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.textDark,
    marginBottom: Spacing.xs,
  },
  seeAll: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.primary,
  },
  statusCard: {
    backgroundColor: Colors.white,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginTop: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 8,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  statusCardTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textDark,
    flex: 1,
  },
  hScroll: {
    gap: Spacing.md,
    paddingRight: Spacing.sm,
  },
  catCard: {
    width: 170,
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.card,
  },
  catImg: {
    width: '100%',
    height: 115,
  },
  catBody: {
    padding: Spacing.md,
  },
  catName: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textDark,
  },
  catMeta: {
    fontSize: 12,
    color: Colors.textLight,
    marginTop: 2,
  },
  locRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: 6,
  },
  locText: {
    fontSize: 11,
    color: Colors.textLight,
    flex: 1,
  },
  campCard: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.md,
    ...Shadow.card,
  },
  campImg: {
    width: 96,
    height: '100%',
    minHeight: 110,
  },
  campBody: {
    flex: 1,
    padding: Spacing.md,
    justifyContent: 'center',
    gap: 5,
  },
  campTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textDark,
  },
  campShelter: {
    fontSize: 12,
    color: Colors.textLight,
    marginBottom: 4,
  },
  campFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 2,
  },
  campRaised: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primaryDark,
  },
  campTarget: {
    fontSize: 11,
    color: Colors.textLight,
  },
  emptyMini: {
    backgroundColor: Colors.white,
    borderRadius: Radius.md,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
});
