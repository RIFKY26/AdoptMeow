import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  ErrorState,
  LoadingView,
  PrimaryButton,
  RemoteImage,
  StatusBadge,
  statusTone,
} from '@/components/adoptmeow/UI';
import { useAuth } from '@/contexts/AuthContext';
import { getCat } from '@/services/kucingService';
import { getMyApplication } from '@/services/adopsiService';
import type { AdoptCat } from '@/types/adoptmeow';
import { Colors, Radius, Shadow, Spacing } from '@/constants/theme';

export default function AdopsiDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user, isLoggedIn } = useAuth();

  const catId = Number(id);
  const [cat, setCat] = useState<AdoptCat | null>(null);
  const [myStatus, setMyStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      const data = await getCat(catId);
      setCat(data);
      if (user && data) {
        const app = await getMyApplication(user.id, catId).catch(() => null);
        setMyStatus(app?.status ?? null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat detail kucing.');
    } finally {
      setLoading(false);
    }
  }, [catId, user]);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) return <LoadingView label="Memuat detail kucing..." />;
  if (error || !cat) return <ErrorState message={error || 'Data kucing tidak ditemukan.'} onRetry={load} />;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <RemoteImage uri={cat.image} style={styles.heroImg} icon="paw" iconSize={52} />

      <View style={styles.card}>
        <View style={styles.rowBetween}>
          <Text style={styles.name}>{cat.name}</Text>
          <StatusBadge label={cat.adopted ? 'Sudah Diadopsi' : cat.health} tone={statusTone(cat.health)} />
        </View>
        <View style={styles.metaGrid}>
          <View style={styles.metaPill}>
            <Text style={styles.metaLabel}>Ras</Text>
            <Text style={styles.metaVal}>{cat.breed}</Text>
          </View>
          <View style={styles.metaPill}>
            <Text style={styles.metaLabel}>Gender</Text>
            <Text style={styles.metaVal}>{cat.gender}</Text>
          </View>
          <View style={styles.metaPill}>
            <Text style={styles.metaLabel}>Usia</Text>
            <Text style={styles.metaVal}>{cat.age}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Tentang {cat.name}</Text>
        <Text style={styles.desc}>{cat.description}</Text>

        <View style={styles.shelterBox}>
          <Ionicons name="home-outline" size={20} color={Colors.primary} />
          <View style={{ flex: 1 }}>
            <Text style={styles.shelterName}>{cat.shelter.name}</Text>
            <Text style={styles.shelterLoc}>{cat.shelter.location}</Text>
          </View>
        </View>

        {myStatus ? (
          <View style={styles.appliedBox}>
            <Text style={styles.appliedTitle}>Kamu sudah mengajukan adopsi</Text>
            <StatusBadge label={myStatus} tone={statusTone(myStatus)} />
          </View>
        ) : cat.adopted ? (
          <StatusBadge label="Kucing ini sudah diadopsi" tone="green" />
        ) : (
          <PrimaryButton
            title={isLoggedIn ? 'Ajukan Adopsi Sekarang' : 'Masuk untuk Mengajukan Adopsi'}
            onPress={() => {
              if (!isLoggedIn) {
                router.push('/auth/pilih-login');
                return;
              }
              router.push({ pathname: '/adopsi/form/[id]', params: { id: String(cat.id) } });
            }}
            style={{ marginTop: Spacing.lg }}
          />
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
    height: 260,
  },
  card: {
    backgroundColor: Colors.white,
    margin: Spacing.lg,
    marginTop: -20,
    borderRadius: Radius.lg,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.card,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  name: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.textDark,
    flex: 1,
  },
  metaGrid: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginVertical: Spacing.lg,
  },
  metaPill: {
    flex: 1,
    backgroundColor: Colors.bgMain,
    borderRadius: Radius.md,
    padding: Spacing.md,
    alignItems: 'center',
  },
  metaLabel: {
    fontSize: 11,
    color: Colors.textLight,
  },
  metaVal: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textDark,
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textDark,
    marginBottom: 6,
  },
  desc: {
    fontSize: 14,
    color: Colors.textLight,
    lineHeight: 21,
  },
  shelterBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.primaryLight,
    padding: Spacing.md,
    borderRadius: Radius.md,
    marginTop: Spacing.lg,
  },
  shelterName: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.primaryDark,
  },
  shelterLoc: {
    fontSize: 12,
    color: Colors.textDark,
  },
  appliedBox: {
    marginTop: Spacing.lg,
    padding: Spacing.md,
    backgroundColor: Colors.secondaryLight,
    borderRadius: Radius.md,
    gap: 8,
  },
  appliedTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.secondary,
  },
});
