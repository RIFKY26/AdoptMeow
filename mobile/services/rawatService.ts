import { supabase, unwrap } from '@/lib/supabase';
import type { CareGuide, CatActivity, CatReminder, MyCat } from '@/types/adoptmeow';
import { resolveImageUrl } from './storageService';

interface PengingatRow {
  id_pengingat: number;
  judul: string;
  waktu: string;
  frekuensi: 'harian' | 'mingguan';
  status: boolean;
}

interface AktivitasRow {
  id_aktivitas: number;
  judul: string;
  deskripsi: string | null;
  tanggal: string;
  waktu: string;
  alarm: boolean;
}

interface KucingRow {
  id_kucing: number;
  nama_kucing: string;
  usia: number | null;
  foto: string | null;
  jenis_kucing?: { jenis_kucing: string } | null;
  jenis_kelamin?: { jenis_kelamin: string } | null;
  kondisi_kucing?: { kondisi_kucing: string } | null;
  kucing_pengingat: PengingatRow[];
  kucing_aktivitas: AktivitasRow[];
}

function toReminder(p: PengingatRow): CatReminder {
  return {
    id: p.id_pengingat,
    title: p.judul,
    time: p.waktu.slice(0, 5),
    frequency: p.frekuensi,
    checked: p.status,
  };
}

function toActivity(a: AktivitasRow): CatActivity {
  const d = new Date(a.tanggal + 'T00:00:00');
  const hhmm = a.waktu.slice(0, 5);
  return {
    id: a.id_aktivitas,
    title: a.judul,
    details: a.deskripsi ?? '',
    date: a.tanggal,
    day: String(d.getDate()),
    month: d.toLocaleDateString('id-ID', { month: 'short' }),
    time: `Pukul ${hhmm}`,
    timeInput: hhmm,
    alarm: a.alarm,
  };
}

export async function getMyCats(userId: string): Promise<MyCat[]> {
  const rows = await unwrap<KucingRow[]>(
    supabase
      .from('kucing')
      .select(
        '*, jenis_kucing(jenis_kucing), jenis_kelamin(jenis_kelamin), kondisi_kucing(kondisi_kucing), kucing_pengingat(*), kucing_aktivitas(*)',
      )
      .eq('id_adopter', userId)
      .order('id_kucing'),
  );
  return (rows ?? []).map((k) => ({
    id: k.id_kucing,
    name: k.nama_kucing,
    tag: k.kondisi_kucing?.kondisi_kucing ?? 'Sehat',
    gender: k.jenis_kelamin?.jenis_kelamin ?? '-',
    breed: k.jenis_kucing?.jenis_kucing ?? '-',
    age: `${k.usia ?? '-'} thn`,
    image: resolveImageUrl(k.foto),
    reminders: (k.kucing_pengingat ?? []).map(toReminder).sort((a, b) => a.time.localeCompare(b.time)),
    activities: (k.kucing_aktivitas ?? []).map(toActivity).sort((a, b) => a.date.localeCompare(b.date)),
  }));
}

export interface AddCatPayload {
  nama_kucing: string;
  id_jenis_kucing?: number | null;
  id_jenis_kelamin?: number | null;
  id_kondisi_kucing?: number | null;
  id_sifat?: number | null;
  usia?: number | null;
  foto?: string | null;
}

export async function addCat(row: AddCatPayload) {
  return unwrap(supabase.from('kucing').insert(row));
}

export async function saveReminder(
  catId: number,
  r: { id?: number; title: string; time: string; frequency: 'harian' | 'mingguan'; checked: boolean },
) {
  const payload = {
    id_kucing: catId,
    judul: r.title,
    waktu: r.time,
    frekuensi: r.frequency,
    status: r.checked,
  };
  return unwrap(
    r.id
      ? supabase.from('kucing_pengingat').update(payload).eq('id_pengingat', r.id)
      : supabase.from('kucing_pengingat').insert(payload),
  );
}

export async function deleteReminder(id: number) {
  return unwrap(supabase.from('kucing_pengingat').delete().eq('id_pengingat', id));
}

export async function saveActivity(
  catId: number,
  a: { id?: number; title: string; details: string; date: string; timeInput: string; alarm: boolean },
) {
  const payload = {
    id_kucing: catId,
    judul: a.title,
    deskripsi: a.details,
    tanggal: a.date,
    waktu: a.timeInput,
    alarm: a.alarm,
  };
  return unwrap(
    a.id
      ? supabase.from('kucing_aktivitas').update(payload).eq('id_aktivitas', a.id)
      : supabase.from('kucing_aktivitas').insert(payload),
  );
}

export async function setAlarm(id: number, alarm: boolean) {
  return unwrap(supabase.from('kucing_aktivitas').update({ alarm }).eq('id_aktivitas', id));
}

export async function getGuides(): Promise<CareGuide[]> {
  const rows = await unwrap<CareGuide[]>(supabase.from('panduan_rawat').select().order('id'));
  return rows ?? [];
}
