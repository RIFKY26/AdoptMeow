import React from 'react';
import {
  ActivityIndicator,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  type ImageStyle,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Radius, Shadow, Spacing } from '@/constants/theme';
import { configError } from '@/lib/supabase';

export function ConfigBanner() {
  if (!configError) return null;
  return (
    <View style={styles.banner}>
      <Ionicons name="warning-outline" size={18} color="#92400E" />
      <Text style={styles.bannerText}>{configError}</Text>
    </View>
  );
}

export function LoadingView({ label = 'Memuat data...' }: { label?: string }) {
  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={Colors.primary} />
      <Text style={styles.centerText}>{label}</Text>
    </View>
  );
}

export function EmptyState({
  icon = 'paw-outline',
  title,
  subtitle,
  actionLabel,
  onAction,
}: {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.center}>
      <View style={styles.iconCircle}>
        <Ionicons name={icon} size={30} color={Colors.primary} />
      </View>
      <Text style={styles.stateTitle}>{title}</Text>
      {subtitle ? <Text style={styles.centerText}>{subtitle}</Text> : null}
      {actionLabel && onAction ? (
        <PrimaryButton title={actionLabel} onPress={onAction} style={{ marginTop: Spacing.md }} />
      ) : null}
    </View>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <View style={styles.center}>
      <View style={[styles.iconCircle, { backgroundColor: Colors.dangerLight }]}>
        <Ionicons name="alert-circle-outline" size={30} color={Colors.danger} />
      </View>
      <Text style={styles.stateTitle}>Terjadi Kendala</Text>
      <Text style={styles.centerText}>{message}</Text>
      {onRetry ? (
        <PrimaryButton title="Coba Lagi" onPress={onRetry} style={{ marginTop: Spacing.md }} />
      ) : null}
    </View>
  );
}

export function LoginPromptCard({
  title = 'Silakan masuk terlebih dahulu',
  message = 'Fitur ini memerlukan akun AdoptMeow agar data tersimpan aman di profilmu.',
  onLogin,
}: {
  title?: string;
  message?: string;
  onLogin: () => void;
}) {
  return (
    <View style={styles.promptCard}>
      <View style={styles.iconCircle}>
        <Ionicons name="lock-closed-outline" size={26} color={Colors.primary} />
      </View>
      <Text style={styles.stateTitle}>{title}</Text>
      <Text style={styles.centerText}>{message}</Text>
      <PrimaryButton title="Masuk / Daftar" onPress={onLogin} style={{ marginTop: Spacing.md, width: '100%' }} />
    </View>
  );
}

export function PrimaryButton({
  title,
  onPress,
  loading = false,
  disabled = false,
  style,
  color = Colors.primary,
}: {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  color?: string;
}) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      disabled={disabled || loading}
      onPress={onPress}
      style={[
        styles.primaryBtn,
        { backgroundColor: color },
        (disabled || loading) && { opacity: 0.6 },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={Colors.white} size="small" />
      ) : (
        <Text style={styles.primaryBtnText}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

export function OutlineButton({
  title,
  onPress,
  style,
  color = Colors.primary,
}: {
  title: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  color?: string;
}) {
  return (
    <TouchableOpacity
      activeOpacity={0.85}
      onPress={onPress}
      style={[styles.outlineBtn, { borderColor: color }, style]}
    >
      <Text style={[styles.outlineBtnText, { color }]}>{title}</Text>
    </TouchableOpacity>
  );
}

export function RemoteImage({
  uri,
  style,
  icon = 'paw',
  iconSize = 28,
}: {
  uri?: string | null;
  style?: StyleProp<ImageStyle>;
  icon?: keyof typeof Ionicons.glyphMap;
  iconSize?: number;
}) {
  if (uri) {
    return <Image source={{ uri }} style={[styles.imageBase, style]} resizeMode="cover" />;
  }
  return (
    <View style={[styles.imagePlaceholder, style]}>
      <Ionicons name={icon} size={iconSize} color={Colors.primary} />
    </View>
  );
}

export function StatusBadge({ label, tone = 'green' }: { label: string; tone?: 'green' | 'blue' | 'yellow' | 'red' }) {
  const palette = {
    green: { bg: Colors.primaryLight, text: Colors.primaryDark },
    blue: { bg: Colors.secondaryLight, text: Colors.secondary },
    yellow: { bg: Colors.yellowLight, text: '#92400E' },
    red: { bg: Colors.dangerLight, text: Colors.danger },
  }[tone];
  return (
    <View style={[styles.badge, { backgroundColor: palette.bg }]}>
      <Text style={[styles.badgeText, { color: palette.text }]}>{label}</Text>
    </View>
  );
}

export function ProgressBar({ percent }: { percent: number }) {
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <View style={styles.progressTrack}>
      <View style={[styles.progressFill, { width: `${clamped}%` }]} />
    </View>
  );
}

export function statusTone(status: string): 'green' | 'blue' | 'yellow' | 'red' {
  const s = status.toLowerCase();
  if (s.includes('diselamatkan') || s.includes('disetujui') || s.includes('sehat')) return 'green';
  if (s.includes('penanganan') || s.includes('meninjau') || s.includes('perawatan')) return 'blue';
  if (s.includes('terluka') || s.includes('sakit')) return 'red';
  return 'yellow';
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    backgroundColor: Colors.yellowLight,
    borderColor: Colors.yellow,
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  bannerText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 18,
    color: '#92400E',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: Spacing.xxl,
  },
  iconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  stateTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.textDark,
    textAlign: 'center',
    marginBottom: Spacing.xs,
  },
  centerText: {
    fontSize: 14,
    color: Colors.textLight,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: Spacing.xs,
  },
  promptCard: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    ...Shadow.card,
  },
  primaryBtn: {
    backgroundColor: Colors.primary,
    paddingVertical: 12,
    paddingHorizontal: Spacing.xl,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
  },
  primaryBtnText: {
    color: Colors.white,
    fontWeight: '700',
    fontSize: 14,
  },
  outlineBtn: {
    backgroundColor: Colors.white,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    paddingVertical: 11,
    paddingHorizontal: Spacing.xl,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
  },
  outlineBtnText: {
    fontWeight: '700',
    fontSize: 14,
  },
  imageBase: {
    backgroundColor: Colors.bgLight,
  },
  imagePlaceholder: {
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radius.pill,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  progressTrack: {
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: Radius.pill,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: Radius.pill,
  },
});
