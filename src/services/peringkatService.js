import { supabase, unwrap } from '@/lib/supabase'

// id_poin: 1 = Donasi, 2 = Adopsi, 3 = Lapor
export const POINT_TYPES = {
  1: { type: 'donasi', icon: 'fa-hand-holding-heart', title: 'Donasi' },
  2: { type: 'adopsi', icon: 'fa-paw', title: 'Adopsi Kucing' },
  3: { type: 'lapor', icon: 'fa-flag', title: 'Laporan' },
}

// Hapus fallback foto selebriti / nama demo hardcoded: hanya gunakan URL avatar publik valid jika ada
function cleanAvatar(value) {
  if (!value) return null
  if (/^https?:\/\//.test(value)) return value
  if (value.startsWith('/image/peringkat/')) return null
  return value.startsWith('/') ? value : null
}

export async function getLeaderboard() {
  const rows = await unwrap(supabase.rpc('get_peringkat'))
  return rows
    .filter((r) => !String(r.id).startsWith('demo-'))
    .map((r, i) => ({
      id: r.id,
      rank: i + 1,
      nama: r.nama || 'Sahabat Meow',
      avatar: cleanAvatar(r.avatar),
      totalPoin: Number(r.total_poin || 0),
      poinAdopsi: Number(r.poin_adopsi || 0),
      poinDonasi: Number(r.poin_donasi || 0),
      poinLapor: Number(r.poin_lapor || 0),
    }))
}

export async function getPointHistory(userId) {
  if (!userId || String(userId).startsWith('demo-')) return []
  const rows = await unwrap(supabase.rpc('get_riwayat_poin', { u: userId }))
  return rows.map((h) => ({
    ...POINT_TYPES[h.id_poin],
    id: h.id_history,
    description: h.deskripsi,
    points: Number(h.poin || 0),
    date: new Date(h.tanggal).toLocaleDateString('id-ID', { dateStyle: 'long' }),
  }))
}
