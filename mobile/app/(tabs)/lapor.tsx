import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  ConfigBanner,
  EmptyState,
  ErrorState,
  LoadingView,
  LoginPromptCard,
  PrimaryButton,
  RemoteImage,
  StatusBadge,
  statusTone,
} from '@/components/adoptmeow/UI';
import { useAuth } from '@/contexts/AuthContext';
import { deleteReport, getReports } from '@/services/laporService';
import type { ReportItem } from '@/types/adoptmeow';
import { Colors, Radius, Shadow, Spacing } from '@/constants/theme';

export default function LaporScreen() {
  const router = useRouter();
  const { user, isLoggedIn, configError } = useAuth();
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadReports = useCallback(async () => {
    if (configError || !user) {
      setLoading(false);
      setRefreshing(false);
      return;
    }
    setError('');
    try {
      setReports(await getReports(user.id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat daftar laporan.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user, configError]);

  useEffect(() => {
    void loadReports();
  }, [loadReports]);

  useFocusEffect(
    useCallback(() => {
      if (user && !configError) {
        void loadReports();
      }
    }, [user, configError, loadReports]),
  );

  function confirmDelete(item: ReportItem) {
    Alert.alert('Hapus Laporan', `Yakin ingin menghapus "${item.headline}"?`, [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Hapus',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteReport(item.id);
            setReports((prev) => prev.filter((r) => r.id !== item.id));
          } catch (err) {
            Alert.alert('Gagal', err instanceof Error ? err.message : 'Tidak dapat menghapus laporan.');
          }
        },
      },
    ]);
  }

  if (!isLoggedIn) {
    return (
      <View style={styles.authWrap}>
        <ConfigBanner />
        <LoginPromptCard
          title="Masuk untuk Melihat & Membuat Laporan"
          message="Sesuai aturan keamanan Supabase, laporan kucing terlantar hanya dapat diakses oleh pengguna yang sudah login."
          onLogin={() => router.push('/auth/pilih-login')}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {loading ? (
        <LoadingView label="Memuat laporan kucing..." />
      ) : error ? (
        <ErrorState message={error} onRetry={loadReports} />
      ) : (
        <FlatList
          data={reports}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.list}
          ListHeaderComponent={
            <View style={styles.headerBox}>
              <ConfigBanner />
              <PrimaryButton
                title="+ Buat Laporan Baru"
                onPress={() => router.push('/lapor/baru')}
              />
            </View>
          }
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                void loadReports();
              }}
              colors={[Colors.primary]}
            />
          }
          ListEmptyComponent={
            <EmptyState
              icon="flag-outline"
              title="Belum ada laporan"
              subtitle="Temukan kucing yang membutuhkan bantuan? Kirim laporan pertama sekarang."
            />
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              <RemoteImage uri={item.image} style={styles.image} icon="flag" iconSize={30} />
              <View style={styles.body}>
                <View style={styles.topRow}>
                  <StatusBadge label={item.status} tone={statusTone(item.status)} />
                  <Text style={styles.date}>{item.date}</Text>
                </View>
                <Text style={styles.title}>{item.headline}</Text>
                <Text style={styles.meta}>
                  {item.ras} • {item.gender} • Kondisi: {item.kondisi}
                </Text>
                <View style={styles.locRow}>
                  <Ionicons name="location-outline" size={14} color={Colors.textLight} />
                  <Text style={styles.locText}>{item.lokasi}</Text>
                </View>
                <Text style={styles.desc} numberOfLines={3}>{item.deskripsi}</Text>
                {item.shelter ? (
                  <Text style={styles.shelter}>Ditangani oleh: {item.shelter}</Text>
                ) : null}
                {item.isOwner && item.status === 'Menunggu Tindakan' ? (
                  <TouchableOpacity style={styles.deleteBtn} onPress={() => confirmDelete(item)}>
                    <Ionicons name="trash-outline" size={15} color={Colors.danger} />
                    <Text style={styles.deleteText}>Hapus Laporan Saya</Text>
                  </TouchableOpacity>
                ) : null}
              </View>
            </View>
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
  authWrap: {
    flex: 1,
    backgroundColor: Colors.bgMain,
    padding: Spacing.xl,
    justifyContent: 'center',
  },
  headerBox: {
    marginBottom: Spacing.lg,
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
    height: 150,
  },
  body: {
    padding: Spacing.lg,
    gap: 5,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  date: {
    fontSize: 11,
    color: Colors.textLight,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.textDark,
    marginTop: 2,
  },
  meta: {
    fontSize: 12,
    color: Colors.secondary,
    fontWeight: '600',
  },
  locRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locText: {
    fontSize: 12,
    color: Colors.textLight,
  },
  desc: {
    fontSize: 13,
    color: Colors.textDark,
    lineHeight: 19,
    marginTop: 2,
  },
  shelter: {
    fontSize: 12,
    color: Colors.primaryDark,
    fontWeight: '600',
    marginTop: 4,
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    marginTop: Spacing.sm,
    paddingVertical: 6,
    paddingHorizontal: 10,
    backgroundColor: Colors.dangerLight,
    borderRadius: Radius.pill,
  },
  deleteText: {
    fontSize: 12,
    color: Colors.danger,
    fontWeight: '700',
  },
});
