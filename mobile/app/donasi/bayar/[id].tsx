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
import { Ionicons } from '@expo/vector-icons';
import { LoginPromptCard, PrimaryButton } from '@/components/adoptmeow/UI';
import { useAuth } from '@/contexts/AuthContext';
import { formatRupiah, simulatePayment } from '@/services/donasiService';
import type { PaymentMethodKey } from '@/types/adoptmeow';
import { Colors, Radius, Shadow, Spacing } from '@/constants/theme';

const PRESET_AMOUNTS = [25000, 50000, 100000, 250000];
const METHODS: { key: PaymentMethodKey; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'bank-transfer', label: 'Transfer Bank', icon: 'business-outline' },
  { key: 'e-wallet', label: 'E-Wallet', icon: 'wallet-outline' },
  { key: 'qris', label: 'QRIS', icon: 'qr-code-outline' },
];

export default function BayarDonasiScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { isLoggedIn, displayName } = useAuth();
  const campaignId = Number(id);

  const [amountText, setAmountText] = useState('50000');
  const [method, setMethod] = useState<PaymentMethodKey>('qris');
  const [donorName, setDonorName] = useState(displayName || '');
  const [submitting, setSubmitting] = useState(false);

  if (!isLoggedIn) {
    return (
      <View style={styles.authWrap}>
        <LoginPromptCard onLogin={() => router.push('/auth/pilih-login')} />
      </View>
    );
  }

  async function handleSimulate() {
    const amount = Number(amountText.replace(/[^0-9]/g, ''));
    if (!Number.isFinite(amount) || amount < 10000 || amount > 100000000) {
      Alert.alert('Validasi', 'Nominal simulasi harus antara Rp 10.000 sampai Rp 100.000.000.');
      return;
    }
    setSubmitting(true);
    try {
      await simulatePayment({
        campaignId,
        method,
        name: donorName,
        amount,
      });
      Alert.alert(
        'Simulasi Donasi Berhasil',
        `Donasi simulasi sebesar ${formatRupiah(amount)} telah tercatat di Supabase (status: simulasi).`,
        [{ text: 'OK', onPress: () => router.back() }],
      );
    } catch (err) {
      Alert.alert('Gagal', err instanceof Error ? err.message : 'Gagal mencatat simulasi donasi.');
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
        <View style={styles.warningBox}>
          <Ionicons name="flask-outline" size={20} color="#92400E" />
          <Text style={styles.warningText}>
            PEMBAYARAN SIMULASI / DEMO: Tidak ada transfer uang nyata. Transaksi dicatat dengan status &quot;simulasi&quot; di database Supabase.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.label}>Pilih Nominal Cepat</Text>
          <View style={styles.presetGrid}>
            {PRESET_AMOUNTS.map((val) => {
              const active = Number(amountText) === val;
              return (
                <TouchableOpacity
                  key={val}
                  style={[styles.presetBtn, active && styles.presetActive]}
                  onPress={() => setAmountText(String(val))}
                >
                  <Text style={[styles.presetText, active && styles.presetTextActive]}>
                    {formatRupiah(val)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.label}>Atau Masukkan Nominal (min. Rp 10.000)</Text>
          <TextInput
            value={amountText}
            onChangeText={setAmountText}
            keyboardType="numeric"
            placeholder="50000"
            placeholderTextColor={Colors.textLight}
            style={styles.input}
          />

          <Text style={styles.label}>Nama Donatur (kosongkan untuk Anonim)</Text>
          <TextInput
            value={donorName}
            onChangeText={setDonorName}
            placeholder="Nama Anda"
            placeholderTextColor={Colors.textLight}
            maxLength={100}
            style={styles.input}
          />

          <Text style={styles.label}>Metode Pembayaran (Simulasi)</Text>
          {METHODS.map((m) => {
            const active = method === m.key;
            return (
              <TouchableOpacity
                key={m.key}
                style={[styles.methodRow, active && styles.methodActive]}
                onPress={() => setMethod(m.key)}
              >
                <Ionicons
                  name={m.icon}
                  size={20}
                  color={active ? Colors.primary : Colors.textLight}
                />
                <Text style={[styles.methodText, active && { color: Colors.primaryDark, fontWeight: '700' }]}>
                  {m.label}
                </Text>
                <Ionicons
                  name={active ? 'radio-button-on' : 'radio-button-off'}
                  size={20}
                  color={active ? Colors.primary : Colors.textLight}
                />
              </TouchableOpacity>
            );
          })}

          <PrimaryButton
            title="Konfirmasi Donasi (Simulasi)"
            onPress={handleSimulate}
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
  warningBox: {
    flexDirection: 'row',
    gap: Spacing.sm,
    backgroundColor: Colors.yellowLight,
    borderWidth: 1,
    borderColor: Colors.yellow,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  warningText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
    color: '#92400E',
    fontWeight: '600',
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.xl,
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.card,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textDark,
    marginTop: Spacing.md,
    marginBottom: 8,
  },
  presetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  presetBtn: {
    width: '48%',
    paddingVertical: 11,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.bgLight,
    alignItems: 'center',
  },
  presetActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  presetText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textDark,
  },
  presetTextActive: {
    color: Colors.primaryDark,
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
  },
  methodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.sm,
  },
  methodActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  methodText: {
    flex: 1,
    fontSize: 14,
    color: Colors.textDark,
  },
});
