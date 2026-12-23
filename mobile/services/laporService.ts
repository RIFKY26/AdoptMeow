import { supabase, unwrap } from '@/lib/supabase';
import type { ReportItem } from '@/types/adoptmeow';
import { resolveImageUrl } from './storageService';

const SELECT = `*, ras:jenis_kucing(jenis_kucing), gender:jenis_kelamin(jenis_kelamin),
  kondisiRef:kondisi_kucing(kondisi_kucing), shelter(nama_shelter)`;

interface LaporRow {
  id_lapor: number;
  headline: string;
  lokasi: string;
  foto_lapor: string;
  jenis_kelamin: number;
  jenis_kucing: number;
  kondisi_kucing: number;
  usia: number | null;
  deskripsi: string;
  status_lapor: string;
  id_adopter: string;
  created_at: string;
  ras?: { jenis_kucing: string } | null;
  gender?: { jenis_kelamin: string } | null;
  kondisiRef?: { kondisi_kucing: string } | null;
  shelter?: { nama_shelter: string } | null;
}

function toReport(r: LaporRow, userId?: string | null): ReportItem {
  return {
    id: r.id_lapor,
    headline: r.headline,
    lokasi: r.lokasi,
    image: resolveImageUrl(r.foto_lapor),
    gender: r.gender?.jenis_kelamin ?? '-',
    ras: r.ras?.jenis_kucing ?? '-',
    kondisi: r.kondisiRef?.kondisi_kucing ?? '-',
    genderId: r.jenis_kelamin,
    rasId: r.jenis_kucing,
    kondisiId: r.kondisi_kucing,
    usia: r.usia,
    deskripsi: r.deskripsi,
    status: r.status_lapor === 'Sudah Diselamatkan' ? 'Diselamatkan' : r.status_lapor,
    shelter: r.shelter?.nama_shelter ?? '',
    date: new Date(r.created_at).toLocaleDateString('id-ID', { dateStyle: 'medium' }),
    isOwner: Boolean(userId && r.id_adopter === userId),
  };
}

export async function getReports(userId?: string | null): Promise<ReportItem[]> {
  const rows = await unwrap<LaporRow[]>(
    supabase.from('lapor').select(SELECT).order('created_at', { ascending: false }).limit(100),
  );
  return (rows ?? []).map((r) => toReport(r, userId));
}

export async function getLatestReport(userId: string): Promise<ReportItem | null> {
  const row = await unwrap<LaporRow | null>(
    supabase
      .from('lapor')
      .select(SELECT)
      .eq('id_adopter', userId)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
  );
  return row ? toReport(row, userId) : null;
}

export interface CreateReportPayload {
  jenis_kucing: number;
  jenis_kelamin: number;
  kondisi_kucing: number;
  usia: number | null;
  headline: string;
  lokasi: string;
  deskripsi: string;
  foto_lapor: string;
  waktu_ditemukan?: string | null;
}

export async function createReport(row: CreateReportPayload) {
  return unwrap(supabase.from('lapor').insert(row));
}

export async function updateReport(id: number, row: Partial<CreateReportPayload>) {
  return unwrap(supabase.from('lapor').update(row).eq('id_lapor', id).select().single());
}

export async function deleteReport(id: number) {
  return unwrap(supabase.from('lapor').delete().eq('id_lapor', id).select().single());
}
