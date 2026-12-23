import { supabase, unwrap } from '@/lib/supabase';
import type { AdoptionApplicationForm } from '@/types/adoptmeow';

export async function submitApplication(idAdopsi: number, f: AdoptionApplicationForm) {
  return unwrap(
    supabase.from('pengajuan_adopsi').insert({
      id_adopsi: idAdopsi,
      merawat: f.pernahRawat === 'pernah' ? 'Pernah' : 'Belum',
      penghasilan: f.cukupUang === 'cukup' ? 'Cukup' : 'Tidak',
      waktu_luang: f.adaWaktu === 'ada' ? 'Ada' : 'Tidak',
      alasan: f.alasan.trim(),
    }),
  );
}

export async function getMyApplication(userId: string, idAdopsi: number) {
  return unwrap<{ status: string } | null>(
    supabase
      .from('pengajuan_adopsi')
      .select('status')
      .match({ id_adopter: userId, id_adopsi: idAdopsi })
      .maybeSingle(),
  );
}

export interface LatestApplicationRow {
  status: string;
  adopsi?: {
    headline: string;
    usia: number;
    jenis_kucing?: { jenis_kucing: string } | null;
    jenis_kelamin?: { jenis_kelamin: string } | null;
  } | null;
}

export async function getLatestApplication(userId: string) {
  return unwrap<LatestApplicationRow | null>(
    supabase
      .from('pengajuan_adopsi')
      .select('status, adopsi(headline, usia, jenis_kucing(jenis_kucing), jenis_kelamin(jenis_kelamin))')
      .eq('id_adopter', userId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
  );
}
