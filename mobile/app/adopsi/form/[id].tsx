import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { LoginPromptCard, PrimaryButton } from '@/components/adoptmeow/UI';
import { useAuth } from '@/contexts/AuthContext';
import { submitApplication } from '@/services/adopsiService';
import { Colors, Radius, Shadow, Spacing } from '@/constants/theme';

function ChoiceRow<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <View style={{ marginBottom: Spacing.md }}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.choiceRow}>
        {options.map((opt) => {
          const active = value === opt.value;
          return (
            <TouchableOpacity
              key={opt.value}
              style={[styles.choiceBtn, active && styles.choiceBtnActive]}
              onPress={() => onChange(opt.value)}
            >
              <Text style={[styles.choiceText, active && styles.choiceTextActive]}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

export default function FormAdopsiScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { isLoggedIn } = useAuth();
  const catId = Number(id);

  const [pernahRawat, setPernahRawat] = useState<'pernah' | 'belum'>('pernah');
  const [cukupUang, setCukupUang] = useState<'cukup' | 'tidak'>('cukup');
  const [adaWaktu, setAdaWaktu] = useState<'ada' | 'tidak'>('ada');
  const [alasan, setAlasan] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isLoggedIn) {
    return (
      <View style={styles.authWrap}>
        <LoginPromptCard onLogin={() => router.push('/auth/pilih-login')} />
      </View>
    );
  }

  async function handleSubmit() {
    if (!alasan.trim()) {
      Alert.alert('Validasi', 'Ceritakan alasan Anda ingin mengadopsi kucing ini.');
      return;
    }
    setSubmitting(true);
    try {
      await submitApplication(catId, { pernahRawat, cukupUang, adaWaktu, alasan });
      Alert.alert(
        'Pengajuan Terkirim',
        'Formulir adopsi berhasil disimpan ke Supabase dengan status "Menerima Formulir Adopsi".',
        [{ text: 'OK', onPress: () => router.replace({ pathname: '/adopsi/[id]', params: { id: String(catId) } }) }],
      );
    } catch (err) {
      Alert.alert('Gagal', err instanceof Error ? err.message : 'Gagal mengirim pengajuan.');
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
          <Text style={styles.title}>Formulir Pengajuan Adopsi</Text>
          <Text style={styles.subtitle}>
            Jawab singkat pertanyaan berikut agar shelter dapat meninjau kesiapan Anda.
          </Text>

          <ChoiceRow
            label="Apakah Anda pernah merawat kucing sebelumnya?"
            value={pernahRawat}
            options={[
              { value: 'pernah', label: 'Pernah' },
              { value: 'belum', label: 'Belum' },
            ]}
            onChange={setPernahRawat}
          />

          <ChoiceRow
            label="Apakah penghasilan cukup untuk pakan & perawatan?"
            value={cukupUang}
            options={[
              { value: 'cukup', label: 'Cukup' },
              { value: 'tidak', label: 'Belum Cukup' },
            ]}
            onChange={setCukupUang}
          />

          <ChoiceRow
            label="Apakah Anda memiliki waktu luang merawat kucing?"
            value={adaWaktu}
            options={[
              { value: 'ada', label: 'Ada' },
              { value: 'tidak', label: 'Tidak' },
            ]}
            onChange={setAdaWaktu}
          />

          <Text style={styles.label}>Alasan ingin mengadopsi (maks. 1000 karakter)</Text>
          <TextInput
            value={alasan}
            onChangeText={setAlasan}
            placeholder="Ceritakan lingkungan rumah dan komitmen Anda..."
            placeholderTextColor={Colors.textLight}
            multiline
            maxLength={1000}
            style={styles.textarea}
          />

          <PrimaryButton
            title="Kirim Pengajuan"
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
    fontSize: 13,
    color: Colors.textLight,
    marginTop: 4,
    marginBottom: Spacing.lg,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textDark,
    marginBottom: 8,
  },
  choiceRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  choiceBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.bgLight,
    alignItems: 'center',
  },
  choiceBtnActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  choiceText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textLight,
  },
  choiceTextActive: {
    color: Colors.primaryDark,
  },
  textarea: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    padding: Spacing.md,
    minHeight: 110,
    textAlignVertical: 'top',
    fontSize: 14,
    color: Colors.textDark,
    backgroundColor: Colors.bgLight,
  },
});
