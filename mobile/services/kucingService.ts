import { supabase, unwrap } from '@/lib/supabase';
import type { AdoptCat, CatOptions, RefOption } from '@/types/adoptmeow';
import { resolveImageUrl } from './storageService';

const SELECT = `*, ras:jenis_kucing(jenis_kucing), gender:jenis_kelamin(jenis_kelamin),
  kondisi:kondisi_kucing(kondisi_kucing), shelter(nama_shelter, lokasi, foto)`;

interface AdopsiRow {
  id_adopsi: number;
  headline: string;
  lokasi: string;
  informasi: string;
  status_verifikasi: string;
  status_adopsi: string;
  usia: number;
  foto_adopsi: string;
  ras?: { jenis_kucing: string } | null;
  gender?: { jenis_kelamin: string } | null;
  kondisi?: { kondisi_kucing: string } | null;
  shelter?: { nama_shelter: string; lokasi: string | null; foto: string | null } | null;
}

function toCat(a: AdopsiRow): AdoptCat {
  return {
    id: a.id_adopsi,
    name: a.headline,
    description: a.informasi,
    image: resolveImageUrl(a.foto_adopsi),
    adopted: a.status_adopsi === 'Sudah Diadopsi',
    statusVerifikasi: a.status_verifikasi,
    age: `${a.usia} thn`,
    ageNum: a.usia,
    gender: a.gender?.jenis_kelamin ?? '-',
    breed: a.ras?.jenis_kucing ?? '-',
    health: a.kondisi?.kondisi_kucing ?? '-',
    shelter: {
      name: a.shelter?.nama_shelter ?? 'Shelter',
      location: a.shelter?.lokasi ?? a.lokasi,
      avatar: resolveImageUrl(a.shelter?.foto),
    },
  };
}

export async function getCats(): Promise<AdoptCat[]> {
  const rows = await unwrap<AdopsiRow[]>(
    supabase.from('adopsi').select(SELECT).eq('status_adopsi', 'Belum Diadopsi').order('id_adopsi'),
  );
  return (rows ?? []).map(toCat);
}

export async function getCat(id: number): Promise<AdoptCat | null> {
  const row = await unwrap<AdopsiRow | null>(
    supabase.from('adopsi').select(SELECT).eq('id_adopsi', id).maybeSingle(),
  );
  return row ? toCat(row) : null;
}

async function listRef(table: string, idCol: string, labelCol: string): Promise<RefOption[]> {
  const rows = await unwrap<Record<string, unknown>[]>(supabase.from(table).select().order(idCol));
  return (rows ?? []).map((r) => ({ id: Number(r[idCol]), label: String(r[labelCol]) }));
}

export async function getOptions(): Promise<CatOptions> {
  const [breeds, genders, conditions, traits] = await Promise.all([
    listRef('jenis_kucing', 'id_jenis_kucing', 'jenis_kucing'),
    listRef('jenis_kelamin', 'id_jenis_kelamin', 'jenis_kelamin'),
    listRef('kondisi_kucing', 'id_kondisi_kucing', 'kondisi_kucing'),
    listRef('sifat_kucing', 'id_sifat', 'sifat'),
  ]);
  return { breeds, genders, conditions, traits };
}
