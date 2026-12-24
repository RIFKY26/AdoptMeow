import { supabase, unwrap } from '@/lib/supabase'
import { imageUrl, avatarUrl } from './storageService'

const SELECT = `*, ras:jenis_kucing(jenis_kucing), gender:jenis_kelamin(jenis_kelamin),
  kondisi:kondisi_kucing(kondisi_kucing), shelter(nama_shelter, lokasi, foto)`

function toCat(a) {
  const gender = a.gender?.jenis_kelamin ?? '-'
  return {
    id: a.id_adopsi,
    name: a.headline,
    description: a.informasi,
    image: imageUrl(a.foto_adopsi),
    adopted: a.status_adopsi === 'Sudah Diadopsi',
    age: `${a.usia} thn`,
    ageNum: a.usia,
    gender,
    genderIcon: gender === 'Betina' ? 'fa-solid fa-venus' : 'fa-solid fa-mars',
    breed: a.ras?.jenis_kucing ?? '-',
    health: a.kondisi?.kondisi_kucing ?? '-',
    shelter: {
      id: a.id_shelter,
      name: a.shelter?.nama_shelter ?? 'Shelter',
      location: a.shelter?.lokasi ?? a.lokasi,
      avatar: avatarUrl(a.shelter?.foto),
    },
  }
}

export async function getCats() {
  const rows = await unwrap(
    supabase.from('adopsi').select(SELECT).eq('status_adopsi', 'Belum Diadopsi').order('id_adopsi'),
  )
  return rows.map(toCat)
}

export async function getCat(id) {
  const row = await unwrap(supabase.from('adopsi').select(SELECT).eq('id_adopsi', id).maybeSingle())
  return row && toCat(row)
}

export async function getOptions() {
  const list = async (table, id) =>
    (await unwrap(supabase.from(table).select().order(id))).map((r) => ({ id: r[id], label: r[table] }))
  const [breeds, genders, conditions] = await Promise.all([
    list('jenis_kucing', 'id_jenis_kucing'),
    list('jenis_kelamin', 'id_jenis_kelamin'),
    list('kondisi_kucing', 'id_kondisi_kucing'),
  ])
  return { breeds, genders, conditions }
}
