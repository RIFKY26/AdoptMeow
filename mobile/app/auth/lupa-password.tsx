import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ConfigBanner, PrimaryButton } from '@/components/adoptmeow/UI';
import { configError } from '@/lib/supabase';
import { resetPassword } from '@/services/authService';
import { Colors, Radius, Shadow, Spacing } from '@/constants/theme';

export default function LupaPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  async function handleReset() {
    setError('');
    setSent(false);
    if (configError) {
      setError(configError);
      return;
    }
    if (!email.trim()) {
      setError('Masukkan alamat email akun Anda.');
      return;
    }
    setSubmitting(true);
    try {
      await resetPassword(email);
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengirim tautan reset password.');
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
          <Text style={styles.title}>Reset Password</Text>
          <Text style={styles.subtitle}>
            Masukkan email terdaftar. Supabase akan mengirimkan tautan untuk mengatur ulang password Anda.
          </Text>

          {error ? <Text style={styles.errorText}>{error}</Text> : null}
          {sent ? (
            <Text style={styles.successText}>
              Tautan reset password telah dikirim ke {email.trim()}. Silakan periksa inbox atau folder spam.
            </Text>
          ) : null}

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

          <PrimaryButton
            title="Kirim Tautan Reset"
            onPress={handleReset}
            loading={submitting}
            style={{ marginTop: Spacing.lg }}
          />

          <Text style={styles.footerText}>
            <Text style={styles.link} onPress={() => router.back()}>
              Kembali ke halaman masuk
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
    marginBottom: Spacing.lg,
    lineHeight: 19,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textDark,
    marginBottom: 6,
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
    lineHeight: 19,
  },
  footerText: {
    marginTop: Spacing.lg,
    textAlign: 'center',
  },
  link: {
    color: Colors.primary,
    fontWeight: '700',
    fontSize: 13,
  },
});
