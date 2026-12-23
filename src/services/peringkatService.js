import { supabase, unwrap } from '@/lib/supabase'
import { imageUrl } from './storageService'

// id_poin: 1 = Donasi, 2 = Adopsi, 3 = Lapor
export const POINT_TYPES = {
  1: { type: 'donasi', icon: 'fa-hand-holding-dollar', title: 'Donasi' },
  2: { type: 'adopsi', icon: 'fa-paw', title: 'Adopsi Kucing' },
  3: { type: 'lapor', icon: 'fa-flag', title: 'Laporan' },
}

export async function getLeaderboard() {
  const rows = await unwrap(supabase.rpc('get_peringkat'))
  return rows.map((r, i) => ({
    id: r.id,
    rank: i + 1,
    nama: r.nama,
    avatar: imageUrl(r.avatar, '/image/peringkat/shaqonel.png'),
    totalPoin: r.total_poin,
    poinAdopsi: r.poin_adopsi,
    poinDonasi: r.poin_donasi,
    poinLapor: r.poin_lapor,
  }))
}

export async function getPointHistory(userId) {
  if (userId.startsWith('demo-')) return []
  const rows = await unwrap(supabase.rpc('get_riwayat_poin', { u: userId }))
  return rows.map((h) => ({
    ...POINT_TYPES[h.id_poin],
    id: h.id_history,
    description: h.deskripsi,
    points: h.poin,
    date: new Date(h.tanggal).toLocaleDateString('id-ID', { dateStyle: 'long' }),
  }))
}
