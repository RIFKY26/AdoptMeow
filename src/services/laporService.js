import { supabase, unwrap } from '@/lib/supabase'
import { imageUrl } from './storageService'

const SELECT = `*, ras:jenis_kucing(jenis_kucing), gender:jenis_kelamin(jenis_kelamin),
  kondisiRef:kondisi_kucing(kondisi_kucing), shelter(nama_shelter)`

function toReport(r, userId) {
  return {
    id: r.id_lapor,
    headline: r.headline,
    image: imageUrl(r.foto_lapor),
    gender: r.gender?.jenis_kelamin,
    ras: r.ras?.jenis_kucing,
    kondisi: r.kondisiRef?.kondisi_kucing,
    genderId: r.jenis_kelamin,
    rasId: r.jenis_kucing,
    kondisiId: r.kondisi_kucing,
    usia: r.usia,
    deskripsi: r.deskripsi,
    status: r.status_lapor === 'Sudah Diselamatkan' ? 'Diselamatkan' : r.status_lapor,
    shelter: r.shelter?.nama_shelter ?? '',
    date: new Date(r.created_at).toLocaleDateString('id-ID', { dateStyle: 'medium' }),
    isOwner: r.id_adopter === userId,
  }
}

export async function getReports(userId) {
  const rows = await unwrap(supabase.from('lapor').select(SELECT).order('created_at', { ascending: false }).limit(100))
  return rows.map((r) => toReport(r, userId))
}
export async function getLatestReport(userId) {
  const row = await unwrap(
    supabase.from('lapor').select(SELECT).eq('id_adopter', userId).order('created_at', { ascending: false }).limit(1).maybeSingle(),
  )
  return row && toReport(row, userId)
}
export const createReport = (row) => unwrap(supabase.from('lapor').insert(row))
// .select().single() agar gagal bila RLS tidak mengizinkan (0 baris terubah)
export const updateReport = (id, row) => unwrap(supabase.from('lapor').update(row).eq('id_lapor', id).select().single())
export const deleteReport = (id) => unwrap(supabase.from('lapor').delete().eq('id_lapor', id).select().single())
