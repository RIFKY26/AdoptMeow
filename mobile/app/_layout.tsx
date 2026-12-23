import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';
import { AuthProvider } from '@/contexts/AuthContext';
import { Colors } from '@/constants/theme';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  return (
    <AuthProvider>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: Colors.white },
          headerTintColor: Colors.textDark,
          headerTitleStyle: { fontWeight: '700' },
          contentStyle: { backgroundColor: Colors.bgMain },
          headerShadowVisible: false,
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="auth/pilih-login" options={{ title: 'Pilih Masuk' }} />
        <Stack.Screen name="auth/login" options={{ title: 'Masuk' }} />
        <Stack.Screen name="auth/register" options={{ title: 'Daftar Akun' }} />
        <Stack.Screen name="auth/lupa-password" options={{ title: 'Lupa Password' }} />
        <Stack.Screen name="adopsi/[id]" options={{ title: 'Detail Kucing' }} />
        <Stack.Screen name="adopsi/form/[id]" options={{ title: 'Pengajuan Adopsi' }} />
        <Stack.Screen name="donasi/[id]" options={{ title: 'Detail Donasi' }} />
        <Stack.Screen name="donasi/bayar/[id]" options={{ title: 'Simulasi Donasi' }} />
        <Stack.Screen name="lapor/baru" options={{ title: 'Buat Laporan' }} />
        <Stack.Screen name="rawat" options={{ title: 'Rawat Kucing' }} />
        <Stack.Screen name="peringkat" options={{ title: 'Peringkat' }} />
      </Stack>
      <StatusBar style="dark" />
    </AuthProvider>
  );
}
