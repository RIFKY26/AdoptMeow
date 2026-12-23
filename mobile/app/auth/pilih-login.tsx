import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { ConfigBanner } from '@/components/adoptmeow/UI';
import { Colors, Radius, Shadow, Spacing } from '@/constants/theme';

export default function PilihLoginScreen() {
  const router = useRouter();

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <ConfigBanner />
      <View style={styles.hero}>
        <View style={styles.logoCircle}>
          <Ionicons name="paw" size={40} color={Colors.white} />
        </View>
        <Text style={styles.brand}>AdoptMeow</Text>
        <Text style={styles.subtitle}>
          Pilih jenis akun untuk masuk dan mulai membantu kucing bersama komunitas kami.
        </Text>
      </View>

      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.85}
        onPress={() => router.push({ pathname: '/auth/login', params: { role: 'adopter' } })}
      >
        <View style={[styles.iconBox, { backgroundColor: Colors.primaryLight }]}>
          <Ionicons name="person-outline" size={28} color={Colors.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.cardTitle}>Masuk sebagai Adopter</Text>
          <Text style={styles.cardDesc}>Adopsi kucing, berdonasi, lapor kucing terlantar, dan rawat peliharaan.</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={Colors.textLight} />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.85}
        onPress={() => router.push({ pathname: '/auth/login', params: { role: 'shelter' } })}
      >
        <View style={[styles.iconBox, { backgroundColor: Colors.secondaryLight }]}>
          <Ionicons name="home-outline" size={28} color={Colors.secondary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.cardTitle}>Masuk sebagai Shelter</Text>
          <Text style={styles.cardDesc}>Akun shelter diajukan saat pendaftaran dan diverifikasi admin.</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={Colors.textLight} />
      </TouchableOpacity>

      <Text style={styles.note}>
        Belum punya akun?{' '}
        <Text style={styles.link} onPress={() => router.push({ pathname: '/auth/register', params: { role: 'adopter' } })}>
          Daftar sekarang
        </Text>
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: Spacing.xl,
    backgroundColor: Colors.bgMain,
    justifyContent: 'center',
  },
  hero: {
    alignItems: 'center',
    marginBottom: Spacing.xxl,
  },
  logoCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.md,
  },
  brand: {
    fontSize: 28,
    fontWeight: '800',
    color: Colors.textDark,
  },
  subtitle: {
    marginTop: Spacing.sm,
    textAlign: 'center',
    color: Colors.textLight,
    fontSize: 14,
    lineHeight: 20,
    paddingHorizontal: Spacing.md,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: Colors.white,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.md,
    ...Shadow.card,
  },
  iconBox: {
    width: 52,
    height: 52,
    borderRadius: Radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textDark,
    marginBottom: 2,
  },
  cardDesc: {
    fontSize: 12,
    color: Colors.textLight,
    lineHeight: 17,
  },
  note: {
    textAlign: 'center',
    marginTop: Spacing.lg,
    fontSize: 14,
    color: Colors.textLight,
  },
  link: {
    color: Colors.primary,
    fontWeight: '700',
  },
});
