import { supabase, unwrap } from '@/lib/supabase';
import type { LeaderboardEntry, PointHistoryItem } from '@/types/adoptmeow';
import { resolveImageUrl } from './storageService';

// id_poin: 1 = Donasi, 2 = Adopsi, 3 = Lapor
export const POINT_TYPES: Record<number, { type: 'donasi' | 'adopsi' | 'lapor'; title: string }> = {
  1: { type: 'donasi', title: 'Donasi' },
  2: { type: 'adopsi', title: 'Adopsi Kucing' },
  3: { type: 'lapor', title: 'Laporan' },
};

interface LeaderboardRow {
  id: string;
  nama: string;
  avatar: string | null;
  total_poin: number;
  poin_adopsi: number;
  poin_donasi: number;
  poin_lapor: number;
}

interface HistoryRow {
  id_history: number;
  id_poin: number;
  deskripsi: string;
  poin: number;
  tanggal: string;
}

export async function getLeaderboard(): Promise<LeaderboardEntry[]> {
  const rows = await unwrap<LeaderboardRow[]>(supabase.rpc('get_peringkat'));
  return (rows ?? []).map((r, i) => ({
    id: r.id,
    rank: i + 1,
    nama: r.nama ?? 'Sahabat Meow',
    avatar: resolveImageUrl(r.avatar),
    totalPoin: Number(r.total_poin || 0),
    poinAdopsi: Number(r.poin_adopsi || 0),
    poinDonasi: Number(r.poin_donasi || 0),
    poinLapor: Number(r.poin_lapor || 0),
  }));
}

export async function getPointHistory(userId: string): Promise<PointHistoryItem[]> {
  if (userId.startsWith('demo-')) return [];
  const rows = await unwrap<HistoryRow[]>(supabase.rpc('get_riwayat_poin', { u: userId }));
  return (rows ?? []).map((h) => {
    const meta = POINT_TYPES[h.id_poin] ?? { type: 'donasi' as const, title: 'Poin' };
    return {
      id: h.id_history,
      type: meta.type,
      title: meta.title,
      description: h.deskripsi,
      points: Number(h.poin || 0),
      date: new Date(h.tanggal).toLocaleDateString('id-ID', { dateStyle: 'long' }),
    };
  });
}
