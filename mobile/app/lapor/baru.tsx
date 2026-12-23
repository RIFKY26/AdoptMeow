import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { LoadingView, LoginPromptCard, PrimaryButton } from '@/components/adoptmeow/UI';
import { useAuth } from '@/contexts/AuthContext';
import { getOptions } from '@/services/kucingService';
import { createReport } from '@/services/laporService';
import { uploadImageFromUri, type LocalPickedImage } from '@/services/storageService';
import type { CatOptions } from '@/types/adoptmeow';
import { Colors, Radius, Shadow, Spacing } from '@/constants/theme';

function ChipSelect({
  label,
  options,
  value,
  onSelect,
}: {
  label: string;
  options: { id: number; label: string }[];
  value: number | null;
  onSelect: (id: number) => void;
}) {
  return (
    <View style={{ marginBottom: Spacing.md }}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.chipsWrap}>
        {options.map((opt) => {
          const active = value === opt.id;
          return (
            <TouchableOpacity
              key={opt.id}
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => onSelect(opt.id)}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{opt.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

export default function FormLaporScreen() {
  const router = useRouter();
  const { isLoggedIn, configError } = useAuth();

  const [options, setOptions] = useState<CatOptions | null>(null);
  const [loadingOpts, setLoadingOpts] = useState(true);
  const [headline, setHeadline] = useState('');
  const [lokasi, setLokasi] = useState('');
  const [usia, setUsia] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [jenisId, setJenisId] = useState<number | null>(null);
  const [genderId, setGenderId] = useState<number | null>(null);
  const [kondisiId, setKondisiId] = useState<number | null>(null);
  const [pickedImage, setPickedImage] = useState<LocalPickedImage | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isLoggedIn || configError) {
      setLoadingOpts(false);
      return;
    }
    getOptions()
      .then((opts) => {
        setOptions(opts);
        if (opts.breeds[0]) setJenisId(opts.breeds[0].id);
        if (opts.genders[0]) setGenderId(opts.genders[0].id);
        if (opts.conditions[0]) setKondisiId(opts.conditions[0].id);
      })
      .catch(() => {})
      .finally(() => setLoadingOpts(false));
  }, [isLoggedIn, configError]);

  if (!isLoggedIn) {
    return (
      <View style={styles.authWrap}>
        <LoginPromptCard onLogin={() => router.push('/auth/pilih-login')} />
      </View>
    );
  }

  if (loadingOpts) return <LoadingView label="Menyiapkan formulir laporan..." />;

  async function pickPhoto() {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Izin Ditolak', 'Izinkan akses galeri untuk melampirkan foto laporan.');
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      quality: 0.7,
    });
    if (!res.canceled && res.assets[0]) {
      const a = res.assets[0];
      setPickedImage({
        uri: a.uri,
        mimeType: a.mimeType,
        fileName: a.fileName,
        fileSize: a.fileSize,
      });
    }
  }

  async function handleSubmit() {
    if (!headline.trim() || !lokasi.trim() || !deskripsi.trim()) {
      Alert.alert('Validasi', 'Judul, lokasi, dan deskripsi wajib diisi.');
      return;
    }
    if (!jenisId || !genderId || !kondisiId) {
      Alert.alert('Validasi', 'Pilih ras, jenis kelamin, dan kondisi kucing.');
      return;
    }
    if (!pickedImage) {
      Alert.alert('Validasi', 'Lampirkan 1 foto kucing untuk memudahkan shelter.');
      return;
    }

    setSubmitting(true);
    try {
      const fotoUrl = await uploadImageFromUri(pickedImage, 'lapor');
      await createReport({
        jenis_kucing: jenisId,
        jenis_kelamin: genderId,
        kondisi_kucing: kondisiId,
        usia: usia ? Number(usia) : null,
        headline: headline.trim(),
        lokasi: lokasi.trim(),
        deskripsi: deskripsi.trim(),
        foto_lapor: fotoUrl,
        waktu_ditemukan: new Date().toISOString(),
      });
      Alert.alert(
        'Laporan Terkirim',
        'Terima kasih! Laporan Anda telah tersimpan di Supabase dan mendapat poin laporan.',
        [{ text: 'OK', onPress: () => router.replace('/(tabs)/lapor') }],
      );
    } catch (err) {
      Alert.alert('Gagal', err instanceof Error ? err.message : 'Gagal mengirim laporan.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <Text style={styles.title}>Laporkan Kucing Terlantar</Text>
          <Text style={styles.subtitle}>
            Foto akan diunggah ke Supabase Storage bucket `adoptmeow-images`.
          </Text>

          <TouchableOpacity style={styles.photoBox} onPress={pickPhoto}>
            {pickedImage ? (
              <Image source={{ uri: pickedImage.uri }} style={styles.previewImg} />
            ) : (
              <View style={styles.photoPlaceholder}>
                <Ionicons name="camera-outline" size={32} color={Colors.primary} />
                <Text style={styles.photoText}>Pilih Foto Kucing (maks. 5 MB)</Text>
              </View>
            )}
          </TouchableOpacity>

          <Text style={styles.label}>Judul Laporan</Text>
          <TextInput
            value={headline}
            onChangeText={setHeadline}
            placeholder="Contoh: Kucing terluka di dekat pasar"
            placeholderTextColor={Colors.textLight}
            style={styles.input}
          />

          <Text style={styles.label}>Lokasi Ditemukan</Text>
          <TextInput
            value={lokasi}
            onChangeText={setLokasi}
            placeholder="Kota / nama jalan / patokan"
            placeholderTextColor={Colors.textLight}
            style={styles.input}
          />

          <Text style={styles.label}>Perkiraan Usia (tahun, opsional)</Text>
          <TextInput
            value={usia}
            onChangeText={setUsia}
            placeholder="Contoh: 1"
            placeholderTextColor={Colors.textLight}
            keyboardType="numeric"
            style={styles.input}
          />

          {options ? (
            <>
              <ChipSelect label="Ras / Jenis Kucing" options={options.breeds} value={jenisId} onSelect={setJenisId} />
              <ChipSelect label="Jenis Kelamin" options={options.genders} value={genderId} onSelect={setGenderId} />
              <ChipSelect label="Kondisi Kucing" options={options.conditions} value={kondisiId} onSelect={setKondisiId} />
            </>
          ) : null}

          <Text style={styles.label}>Deskripsi (maks. 1000 karakter)</Text>
          <TextInput
            value={deskripsi}
            onChangeText={setDeskripsi}
            placeholder="Jelaskan kondisi kucing dan ciri-ciri sekitarnya..."
            placeholderTextColor={Colors.textLight}
            multiline
            maxLength={1000}
            style={[styles.input, { minHeight: 100, textAlignVertical: 'top' }]}
          />

          <PrimaryButton
            title="Kirim Laporan"
            onPress={handleSubmit}
            loading={submitting}
            style={{ marginTop: Spacing.lg }}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  authWrap: {
    flex: 1,
    backgroundColor: Colors.bgMain,
    padding: Spacing.xl,
    justifyContent: 'center',
  },
  container: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl * 2,
    backgroundColor: Colors.bgMain,
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.card,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.textDark,
  },
  subtitle: {
    fontSize: 12,
    color: Colors.textLight,
    marginTop: 4,
    marginBottom: Spacing.md,
  },
  photoBox: {
    height: 170,
    borderRadius: Radius.md,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: Colors.primary,
    overflow: 'hidden',
    backgroundColor: Colors.primaryLight,
    marginBottom: Spacing.md,
  },
  previewImg: {
    width: '100%',
    height: '100%',
  },
  photoPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  photoText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.primaryDark,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textDark,
    marginTop: Spacing.sm,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    fontSize: 14,
    color: Colors.textDark,
    backgroundColor: Colors.bgLight,
    marginBottom: Spacing.sm,
  },
  chipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.bgLight,
  },
  chipActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primary,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textDark,
  },
  chipTextActive: {
    color: Colors.white,
  },
});
