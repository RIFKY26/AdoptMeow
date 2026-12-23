import React, { useState } from 'react';
import {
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

export default function LoginScreen() {
  const router = useRouter();
  const { role } = useLocalSearchParams<{ role?: string }>();
  const isShelter = role === 'shelter';
  const { login, configError } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleLogin() {
    setError('');
    if (configError) {
      setError(configError);
      return;
    }
    if (!email.trim() || !password) {
      setError('Email dan password wajib diisi.');
      return;
    }
    setSubmitting(true);
    try {
      await login(email, password);
      router.replace('/(tabs)');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal masuk. Periksa kembali email dan password.');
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
          <Text style={styles.tag}>{isShelter ? 'AKUN SHELTER' : 'AKUN ADOPTER'}</Text>
          <Text style={styles.title}>Selamat Datang Kembali</Text>
          <Text style={styles.subtitle}>
            Masuk dengan akun AdoptMeow (Supabase) untuk melanjutkan.
          </Text>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <Text style={styles.label}>Email</Text>
          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="nama@email.com"
            placeholderTextColor={Colors.textLight}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            style={styles.input}
          />

          <Text style={styles.label}>Password</Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Masukkan password"
            placeholderTextColor={Colors.textLight}
            secureTextEntry
            style={styles.input}
          />

          <TouchableOpacity
            onPress={() => router.push('/auth/lupa-password')}
            style={styles.forgotWrap}
          >
            <Text style={styles.link}>Lupa password?</Text>
          </TouchableOpacity>

          <PrimaryButton
            title="Masuk"
            onPress={handleLogin}
            loading={submitting}
            color={isShelter ? Colors.secondary : Colors.primary}
            style={{ marginTop: Spacing.sm }}
          />

          <Text style={styles.footerText}>
            Belum punya akun?{' '}
            <Text
              style={[styles.link, isShelter && { color: Colors.secondary }]}
              onPress={() =>
                router.push({ pathname: '/auth/register', params: { role: isShelter ? 'shelter' : 'adopter' } })
              }
            >
              Daftar di sini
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
  tag: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.primary,
    letterSpacing: 1,
    marginBottom: Spacing.xs,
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
    marginBottom: Spacing.lg,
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
  forgotWrap: {
    alignSelf: 'flex-end',
    marginVertical: Spacing.sm,
  },
  errorText: {
    backgroundColor: Colors.dangerLight,
    color: Colors.danger,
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
