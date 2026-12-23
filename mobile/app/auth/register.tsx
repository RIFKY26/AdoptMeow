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
import { ConfigBanner, PrimaryButton } from '@/components/adoptmeow/UI';
import { useAuth } from '@/contexts/AuthContext';
import { Colors, Radius, Shadow, Spacing } from '@/constants/theme';

export default function RegisterScreen() {
  const router = useRouter();
  const { role } = useLocalSearchParams<{ role?: string }>();
  const { register, configError } = useAuth();

  const [ajukanShelter, setAjukanShelter] = useState(role === 'shelter');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function handleRegister() {
    setError('');
    setSuccess('');
    if (configError) {
      setError(configError);
      return;
    }
    if (!name.trim() || !email.trim() || !password) {
      setError('Nama, email, dan password wajib diisi.');
      return;
    }
    if (password.length < 6) {
      setError('Password minimal 6 karakter.');
      return;
    }
    if (phone && phone.trim().length > 20) {
      setError('Nomor telepon maksimal 20 karakter.');
      return;
    }

    setSubmitting(true);
    try {
      const hasSession = await register(
        { name, phone, email, password },
        ajukanShelter,
      );
      if (hasSession) {
        if (ajukanShelter) {
          Alert.alert(
            'Pengajuan Shelter Dikirim',
            'Akun Anda dimulai sebagai adopter sampai admin memverifikasi pengajuan shelter di Supabase.',
          );
        }
        router.replace('/(tabs)');
      } else {
        setSuccess(
          'Pendaftaran berhasil! Cek email Anda untuk verifikasi akun sebelum masuk.',
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mendaftar.');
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
        <ConfigBanner />
        <View style={styles.card}>
          <Text style={styles.title}>Buat Akun AdoptMeow</Text>
          <Text style={styles.subtitle}>
            Semua akun baru otomatis berstatus adopter. Centang pengajuan shelter jika Anda mengelola shelter.
          </Text>

          <View style={styles.segment}>
            <TouchableOpacity
              style={[styles.segBtn, !ajukanShelter && styles.segBtnActive]}
              onPress={() => setAjukanShelter(false)}
            >
              <Text style={[styles.segText, !ajukanShelter && styles.segTextActive]}>Adopter</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.segBtn, ajukanShelter && styles.segBtnActiveBlue]}
              onPress={() => setAjukanShelter(true)}
            >
              <Text style={[styles.segText, ajukanShelter && styles.segTextActive]}>Ajukan Shelter</Text>
            </TouchableOpacity>
          </View>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}
          {success ? <Text style={styles.successText}>{success}</Text> : null}

          <Text style={styles.label}>{ajukanShelter ? 'Nama Shelter' : 'Nama Lengkap'}</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder={ajukanShelter ? 'Contoh: Rumah Kucing BDG' : 'Nama lengkap Anda'}
            placeholderTextColor={Colors.textLight}
            style={styles.input}
          />

          <Text style={styles.label}>No. Telepon</Text>
          <TextInput
            value={phone}
            onChangeText={setPhone}
            placeholder="08xxxxxxxxxx"
            placeholderTextColor={Colors.textLight}
            keyboardType="phone-pad"
            maxLength={20}
            style={styles.input}
          />

          <Text style={styles.label}>Email</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="nama@email.com"
            placeholderTextColor={Colors.textLight}
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
          />

          <Text style={styles.label}>Password</Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Minimal 6 karakter"
            placeholderTextColor={Colors.textLight}
            secureTextEntry
            style={styles.input}
          />

          <PrimaryButton
            title={ajukanShelter ? 'Daftar & Ajukan Shelter' : 'Daftar'}
            onPress={handleRegister}
            loading={submitting}
            color={ajukanShelter ? Colors.secondary : Colors.primary}
            style={{ marginTop: Spacing.lg }}
          />

          <Text style={styles.footerText}>
            Sudah punya akun?{' '}
            <Text style={styles.link} onPress={() => router.replace('/auth/login')}>
              Masuk
            </Text>
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: Spacing.xl,
    backgroundColor: Colors.bgMain,
    justifyContent: 'center',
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
    fontSize: 22,
    fontWeight: '800',
    color: Colors.textDark,
  },
  subtitle: {
    fontSize: 13,
    color: Colors.textLight,
    marginTop: 4,
    marginBottom: Spacing.md,
    lineHeight: 19,
  },
  segment: {
    flexDirection: 'row',
    backgroundColor: Colors.bgMain,
    borderRadius: Radius.pill,
    padding: 4,
    marginBottom: Spacing.md,
  },
  segBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: Radius.pill,
    alignItems: 'center',
  },
  segBtnActive: {
    backgroundColor: Colors.primary,
  },
  segBtnActiveBlue: {
    backgroundColor: Colors.secondary,
  },
  segText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textLight,
  },
  segTextActive: {
    color: Colors.white,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textDark,
    marginBottom: 6,
    marginTop: Spacing.sm,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 11,
    fontSize: 14,
    color: Colors.textDark,
    backgroundColor: Colors.bgLight,
  },
  errorText: {
    backgroundColor: Colors.dangerLight,
    color: Colors.danger,
    padding: Spacing.md,
    borderRadius: Radius.md,
    fontSize: 13,
    marginBottom: Spacing.sm,
  },
  successText: {
    backgroundColor: Colors.primaryLight,
    color: Colors.primaryDark,
    padding: Spacing.md,
    borderRadius: Radius.md,
    fontSize: 13,
    marginBottom: Spacing.sm,
  },
  footerText: {
    marginTop: Spacing.lg,
    textAlign: 'center',
    fontSize: 13,
    color: Colors.textLight,
  },
  link: {
    color: Colors.primary,
    fontWeight: '700',
    fontSize: 13,
  },
});
