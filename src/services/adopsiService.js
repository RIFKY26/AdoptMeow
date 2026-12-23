import { supabase, unwrap } from '@/lib/supabase'

export const submitApplication = (idAdopsi, f) =>
  unwrap(
    supabase.from('pengajuan_adopsi').insert({
      id_adopsi: idAdopsi,
      merawat: f.pernahRawat === 'pernah' ? 'Pernah' : 'Belum',
      penghasilan: f.cukupUang === 'cukup' ? 'Cukup' : 'Tidak',
      waktu_luang: f.adaWaktu === 'ada' ? 'Ada' : 'Tidak',
      alasan: f.alasan.trim(),
    }),
  )

export const getMyApplication = (userId, idAdopsi) =>
  unwrap(
    supabase.from('pengajuan_adopsi').select('status').match({ id_adopter: userId, id_adopsi: idAdopsi }).maybeSingle(),
  )

export const getLatestApplication = (userId) =>
  unwrap(
    supabase
      .from('pengajuan_adopsi')
      .select('status, adopsi(headline, usia, jenis_kucing(jenis_kucing), jenis_kelamin(jenis_kelamin))')
      .eq('id_adopter', userId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
  )
