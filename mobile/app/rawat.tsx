import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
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
  EmptyState,
  ErrorState,
  LoadingView,
  LoginPromptCard,
  PrimaryButton,
  RemoteImage,
  StatusBadge,
} from '@/components/adoptmeow/UI';
import { useAuth } from '@/contexts/AuthContext';
import { addCat, getGuides, getMyCats, saveReminder } from '@/services/rawatService';
import type { CareGuide, MyCat } from '@/types/adoptmeow';
import { Colors, Radius, Shadow, Spacing } from '@/constants/theme';

export default function RawatScreen() {
  const router = useRouter();
  const { user, isLoggedIn, configError } = useAuth();

  const [cats, setCats] = useState<MyCat[]>([]);
  const [guides, setGuides] = useState<CareGuide[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [newAge, setNewAge] = useState('1');
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    if (configError) {
      setLoading(false);
      return;
    }
    setError('');
    try {
      const guideList = await getGuides();
      setGuides(guideList);
      if (user) {
        setCats(await getMyCats(user.id));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data perawatan.');
    } finally {
      setLoading(false);
    }
  }, [user, configError]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleAddCat() {
    if (!newName.trim()) {
      Alert.alert('Validasi', 'Nama kucing wajib diisi.');
      return;
    }
    setSaving(true);
    try {
      await addCat({
        nama_kucing: newName.trim(),
        usia: newAge ? Number(newAge) : 1,
        id_jenis_kucing: 1,
        id_jenis_kelamin: 1,
        id_kondisi_kucing: 1,
      });
      setNewName('');
      setNewAge('1');
      setShowAdd(false);
      await load();
    } catch (err) {
      Alert.alert('Gagal', err instanceof Error ? err.message : 'Gagal menambahkan kucing.');
    } finally {
      setSaving(false);
    }
  }

  async function toggleReminder(catId: number, rem: MyCat['reminders'][number]) {
    try {
      await saveReminder(catId, { ...rem, checked: !rem.checked });
      setCats((prev) =>
        prev.map((c) =>
          c.id !== catId
            ? c
            : {
                ...c,
                reminders: c.reminders.map((r) =>
                  r.id === rem.id ? { ...r, checked: !r.checked } : r,
                ),
              },
        ),
      );
    } catch (err) {
      Alert.alert('Gagal', err instanceof Error ? err.message : 'Gagal memperbarui pengingat.');
    }
  }

  if (loading) return <LoadingView label="Memuat data perawatan kucing..." />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {!isLoggedIn ? (
        <View style={{ marginBottom: Spacing.xl }}>
          <LoginPromptCard
            title="Masuk untuk Mengelola Kucingmu"
            message="Tambahkan kucing peliharaan, buat pengingat makan/vaksin, dan catat aktivitas harian."
            onLogin={() => router.push('/auth/pilih-login')}
          />
        </View>
      ) : (
        <View style={{ marginBottom: Spacing.xl }}>
          <View style={styles.rowBetween}>
            <Text style={styles.sectionTitle}>Kucing Saya ({cats.length})</Text>
            <TouchableOpacity onPress={() => setShowAdd((s) => !s)}>
              <Text style={styles.addLink}>{showAdd ? 'Tutup' : '+ Tambah Kucing'}</Text>
            </TouchableOpacity>
          </View>

          {showAdd ? (
            <View style={styles.card}>
              <Text style={styles.label}>Nama Kucing</Text>
              <TextInput
                value={newName}
                onChangeText={setNewName}
                placeholder="Contoh: Cimol"
                placeholderTextColor={Colors.textLight}
                style={styles.input}
              />
              <Text style={styles.label}>Usia (tahun)</Text>
              <TextInput
                value={newAge}
                onChangeText={setNewAge}
                keyboardType="numeric"
                style={styles.input}
              />
              <PrimaryButton title="Simpan Kucing" onPress={handleAddCat} loading={saving} style={{ marginTop: Spacing.sm }} />
            </View>
          ) : null}

          {cats.length === 0 ? (
            <EmptyState
              icon="paw-outline"
              title="Belum ada kucing"
              subtitle="Tambahkan kucing peliharaanmu atau adopsi kucing dari menu Adopsi."
            />
          ) : (
            cats.map((cat) => (
              <View key={cat.id} style={styles.card}>
                <View style={styles.catHeader}>
                  <RemoteImage uri={cat.image} style={styles.catImg} icon="paw" iconSize={26} />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.catName}>{cat.name}</Text>
                    <Text style={styles.catMeta}>{cat.breed} • {cat.gender} • {cat.age}</Text>
                  </View>
                  <StatusBadge label={cat.tag} tone="green" />
                </View>

                {cat.reminders.length > 0 ? (
                  <View style={{ marginTop: Spacing.md }}>
                    <Text style={styles.subTitle}>Pengingat</Text>
                    {cat.reminders.map((r) => (
                      <TouchableOpacity
                        key={r.id}
                        style={styles.remRow}
                        onPress={() => toggleReminder(cat.id, r)}
                      >
                        <Ionicons
                          name={r.checked ? 'checkbox' : 'square-outline'}
                          size={20}
                          color={r.checked ? Colors.primary : Colors.textLight}
                        />
                        <Text style={[styles.remText, r.checked && { textDecorationLine: 'line-through', color: Colors.textLight }]}>
                          {r.title}
                        </Text>
                        <Text style={styles.remTime}>{r.time}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                ) : null}

                {cat.activities.length > 0 ? (
                  <View style={{ marginTop: Spacing.md }}>
                    <Text style={styles.subTitle}>Aktivitas</Text>
                    {cat.activities.map((a) => (
                      <View key={a.id} style={styles.actRow}>
                        <View style={styles.dateBox}>
                          <Text style={styles.dateDay}>{a.day}</Text>
                          <Text style={styles.dateMon}>{a.month}</Text>
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.actTitle}>{a.title}</Text>
                          <Text style={styles.catMeta}>{a.time}</Text>
                        </View>
                      </View>
                    ))}
                  </View>
                ) : null}
              </View>
            ))
          )}
        </View>
      )}

      {/* Panduan Rawat Publik */}
      <Text style={styles.sectionTitle}>Panduan Rawat Kucing</Text>
      {guides.map((g) => (
        <View key={g.id} style={styles.card}>
          <View style={styles.guideHeader}>
            <Ionicons name="book-outline" size={18} color={Colors.primary} />
            <Text style={styles.guideTitle}>{g.judul}</Text>
          </View>
          <Text style={styles.guideBody}>{g.isi}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl * 2,
    backgroundColor: Colors.bgMain,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: Colors.textDark,
    marginBottom: Spacing.sm,
  },
  addLink: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primary,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.md,
    ...Shadow.card,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textDark,
    marginBottom: 4,
    marginTop: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 9,
    fontSize: 14,
    color: Colors.textDark,
    backgroundColor: Colors.bgLight,
    marginBottom: 6,
  },
  catHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  catImg: {
    width: 56,
    height: 56,
    borderRadius: Radius.md,
    overflow: 'hidden',
  },
  catName: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.textDark,
  },
  catMeta: {
    fontSize: 12,
    color: Colors.textLight,
  },
  subTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textLight,
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  remRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: 6,
  },
  remText: {
    flex: 1,
    fontSize: 14,
    color: Colors.textDark,
  },
  remTime: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.secondary,
  },
  actRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: 6,
  },
  dateBox: {
    width: 44,
    paddingVertical: 4,
    borderRadius: Radius.sm,
    backgroundColor: Colors.secondaryLight,
    alignItems: 'center',
  },
  dateDay: {
    fontSize: 14,
    fontWeight: '800',
    color: Colors.secondary,
  },
  dateMon: {
    fontSize: 10,
    color: Colors.secondary,
    fontWeight: '600',
  },
  actTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textDark,
  },
  guideHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  guideTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textDark,
  },
  guideBody: {
    fontSize: 13,
    color: Colors.textLight,
    lineHeight: 20,
  },
});
