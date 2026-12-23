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
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import {
  ConfigBanner,
  LoginPromptCard,
  OutlineButton,
  PrimaryButton,
  RemoteImage,
  StatusBadge,
} from '@/components/adoptmeow/UI';
import { useAuth } from '@/contexts/AuthContext';
import { getStats, updateProfile } from '@/services/profilService';
import { resolveImageUrl, uploadImageFromUri } from '@/services/storageService';
import type { UserStats } from '@/types/adoptmeow';
import { Colors, Radius, Shadow, Spacing } from '@/constants/theme';

export default function ProfilScreen() {
  const router = useRouter();
  const { user, profile, isLoggedIn, logout, refreshProfile, configError } = useAuth();

  const [stats, setStats] = useState<UserStats | null>(null);
  const [editing, setEditing] = useState(false);
  const [nama, setNama] = useState('');
  const [phone, setPhone] = useState('');
  const [alamat, setAlamat] = useState('');
  const [bio, setBio] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (profile) {
      setNama(profile.nama ?? '');
      setPhone(profile.phone ?? '');
      setAlamat(profile.alamat ?? '');
      setBio(profile.bio ?? '');
    }
  }, [profile]);

  const loadStats = useCallback(async () => {
    if (!user || configError) return;
    try {
      setStats(await getStats(user.id));
    } catch {
      // Abaikan jika gagal memuat statistik
    }
  }, [user, configError]);

  useEffect(() => {
    void loadStats();
  }, [loadStats]);

  async function handlePickAvatar() {
    if (!user) return;
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Izin Ditolak', 'Izinkan akses galeri untuk mengganti foto profil.');
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (res.canceled || !res.assets[0]) return;
    const asset = res.assets[0];
    setUploading(true);
    try {
      const publicUrl = await uploadImageFromUri(
        {
          uri: asset.uri,
          mimeType: asset.mimeType,
          fileName: asset.fileName,
          fileSize: asset.fileSize,
        },
        'profil',
      );
      await updateProfile(user.id, { foto: publicUrl });
      await refreshProfile();
      Alert.alert('Berhasil', 'Foto profil berhasil diperbarui.');
    } catch (err) {
      Alert.alert('Gagal Unggah', err instanceof Error ? err.message : 'Gagal mengunggah foto.');
    } finally {
      setUploading(false);
    }
  }

  async function handleSaveProfile() {
    if (!user) return;
    if (!nama.trim()) {
      Alert.alert('Validasi', 'Nama tidak boleh kosong.');
      return;
    }
    if (phone.trim().length > 20) {
      Alert.alert('Validasi', 'Nomor telepon maksimal 20 karakter.');
      return;
    }
    setSaving(true);
    try {
      await updateProfile(user.id, {
        nama: nama.trim(),
        phone: phone.trim() || null,
        alamat: alamat.trim() || null,
        bio: bio.trim() || null,
      });
      await refreshProfile();
      setEditing(false);
      Alert.alert('Berhasil', 'Profil Anda telah diperbarui.');
    } catch (err) {
      Alert.alert('Gagal', err instanceof Error ? err.message : 'Gagal menyimpan profil.');
    } finally {
      setSaving(false);
    }
  }

  function handleLogout() {
    Alert.alert('Keluar', 'Yakin ingin keluar dari akun AdoptMeow?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Keluar',
        style: 'destructive',
        onPress: () => {
          void logout();
        },
      },
    ]);
  }

  if (!isLoggedIn) {
    return (
      <View style={styles.authWrap}>
        <ConfigBanner />
        <LoginPromptCard
          title="Belum Masuk Akun"
          message="Masuk atau daftar akun AdoptMeow untuk melihat profil, poin kebaikan, dan kucing rawatanmu."
          onLogin={() => router.push('/auth/pilih-login')}
        />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <ConfigBanner />

      <View style={styles.heroCard}>
        <TouchableOpacity onPress={handlePickAvatar} disabled={uploading} style={styles.avatarWrap}>
          <RemoteImage uri={resolveImageUrl(profile?.foto)} style={styles.avatar} icon="person" iconSize={38} />
          <View style={styles.cameraBadge}>
            <Ionicons name="camera" size={14} color={Colors.white} />
          </View>
        </TouchableOpacity>
        <Text style={styles.name}>{profile?.nama || user?.email}</Text>
        <Text style={styles.email}>{user?.email}</Text>
        <View style={{ marginTop: 8 }}>
          <StatusBadge
            label={profile?.role === 'shelter' ? 'Shelter Terverifikasi' : 'Adopter'}
            tone={profile?.role === 'shelter' ? 'blue' : 'green'}
          />
        </View>
        {uploading ? <Text style={styles.uploadingText}>Mengunggah foto...</Text> : null}
      </View>

      {/* Statistik */}
      <View style={styles.statsCard}>
        <View style={styles.statBox}>
          <Text style={styles.statNum}>{stats?.totalPoin ?? 0}</Text>
          <Text style={styles.statLabel}>Total Poin</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.statBox}>
          <Text style={styles.statNum}>#{stats?.peringkat ?? '-'}</Text>
          <Text style={styles.statLabel}>Peringkat</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.statBox}>
          <Text style={styles.statNum}>{stats?.totalDonasi ?? 0}</Text>
          <Text style={styles.statLabel}>Donasi</Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.statBox}>
          <Text style={styles.statNum}>{stats?.totalLapor ?? 0}</Text>
          <Text style={styles.statLabel}>Lapor</Text>
        </View>
      </View>

      {/* Menu Cepat */}
      <View style={styles.card}>
        <TouchableOpacity style={styles.menuItem} onPress={() => router.push('/rawat')}>
          <Ionicons name="medkit-outline" size={20} color={Colors.secondary} />
          <Text style={styles.menuText}>Rawat Kucing Saya</Text>
          <Ionicons name="chevron-forward" size={18} color={Colors.textLight} />
        </TouchableOpacity>
        <TouchableOpacity style={[styles.menuItem, { borderBottomWidth: 0 }]} onPress={() => router.push('/peringkat')}>
          <Ionicons name="trophy-outline" size={20} color="#7C3AED" />
          <Text style={styles.menuText}>Papan Peringkat</Text>
          <Ionicons name="chevron-forward" size={18} color={Colors.textLight} />
        </TouchableOpacity>
      </View>

      {/* Edit Profil */}
      <View style={styles.card}>
        <View style={styles.rowBetween}>
          <Text style={styles.sectionTitle}>Data Diri</Text>
          {!editing ? (
            <TouchableOpacity onPress={() => setEditing(true)}>
              <Text style={styles.editLink}>Edit</Text>
            </TouchableOpacity>
          ) : null}
        </View>

        {editing ? (
          <View style={{ marginTop: Spacing.sm }}>
            <Text style={styles.label}>Nama</Text>
            <TextInput value={nama} onChangeText={setNama} style={styles.input} />
            <Text style={styles.label}>No. Telepon</Text>
            <TextInput value={phone} onChangeText={setPhone} keyboardType="phone-pad" maxLength={20} style={styles.input} />
            <Text style={styles.label}>Alamat</Text>
            <TextInput value={alamat} onChangeText={setAlamat} style={styles.input} />
            <Text style={styles.label}>Bio</Text>
            <TextInput value={bio} onChangeText={setBio} multiline style={[styles.input, { minHeight: 70 }]} />
            <View style={{ flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.md }}>
              <OutlineButton title="Batal" onPress={() => setEditing(false)} style={{ flex: 1 }} />
              <PrimaryButton title="Simpan" onPress={handleSaveProfile} loading={saving} style={{ flex: 1 }} />
            </View>
          </View>
        ) : (
          <View style={{ gap: 8, marginTop: Spacing.sm }}>
            <Text style={styles.infoRow}>Telepon: <Text style={styles.infoVal}>{profile?.phone || '-'}</Text></Text>
            <Text style={styles.infoRow}>Alamat: <Text style={styles.infoVal}>{profile?.alamat || '-'}</Text></Text>
            <Text style={styles.infoRow}>Bio: <Text style={styles.infoVal}>{profile?.bio || '-'}</Text></Text>
          </View>
        )}
      </View>

      <OutlineButton
        title="Keluar dari Akun"
        onPress={handleLogout}
        color={Colors.danger}
        style={{ marginTop: Spacing.sm }}
      />
    </ScrollView>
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
  heroCard: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.md,
    ...Shadow.card,
  },
  avatarWrap: {
    position: 'relative',
    marginBottom: Spacing.md,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    overflow: 'hidden',
  },
  cameraBadge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.white,
  },
  name: {
    fontSize: 20,
    fontWeight: '800',
    color: Colors.textDark,
  },
  email: {
    fontSize: 13,
    color: Colors.textLight,
    marginTop: 2,
  },
  uploadingText: {
    marginTop: 8,
    fontSize: 12,
    color: Colors.primary,
  },
  statsCard: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    paddingVertical: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.md,
    ...Shadow.card,
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statNum: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.primaryDark,
  },
  statLabel: {
    fontSize: 11,
    color: Colors.textLight,
    marginTop: 2,
  },
  divider: {
    width: 1,
    backgroundColor: Colors.border,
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
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  menuText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textDark,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textDark,
  },
  editLink: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primary,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textDark,
    marginTop: Spacing.sm,
    marginBottom: 4,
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
  },
  infoRow: {
    fontSize: 13,
    color: Colors.textLight,
  },
  infoVal: {
    color: Colors.textDark,
    fontWeight: '600',
  },
});
