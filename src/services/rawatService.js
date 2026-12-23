import { supabase, unwrap } from '@/lib/supabase'
import { imageUrl } from './storageService'
import kucingSvg from '@/assets/images/kucing.svg'

const toReminder = (p) => ({
  id: p.id_pengingat,
  title: p.judul,
  time: p.waktu.slice(0, 5),
  frequency: p.frekuensi,
  checked: p.status,
})
const toActivity = (a) => {
  const d = new Date(a.tanggal + 'T00:00:00')
  return {
    id: a.id_aktivitas,
    title: a.judul,
    details: a.deskripsi,
    date: a.tanggal,
    day: String(d.getDate()),
    month: d.toLocaleDateString('id-ID', { month: 'short' }),
    time: `Pukul ${a.waktu.slice(0, 5)}`,
    alarm: a.alarm,
  }
}

export async function getMyCats(userId) {
  const rows = await unwrap(
    supabase
      .from('kucing')
      .select(
        '*, jenis_kucing(jenis_kucing), jenis_kelamin(jenis_kelamin), kondisi_kucing(kondisi_kucing), kucing_pengingat(*), kucing_aktivitas(*)',
      )
      .eq('id_adopter', userId)
      .order('id_kucing'),
  )
  return rows.map((k) => ({
    id: k.id_kucing,
    name: k.nama_kucing,
    tag: k.kondisi_kucing?.kondisi_kucing,
    gender: k.jenis_kelamin?.jenis_kelamin,
    breed: k.jenis_kucing?.jenis_kucing,
    age: `${k.usia ?? '-'} thn`,
    image: imageUrl(k.foto, kucingSvg),
    reminders: k.kucing_pengingat.map(toReminder).sort((a, b) => a.time.localeCompare(b.time)),
    activities: k.kucing_aktivitas.map(toActivity).sort((a, b) => a.date.localeCompare(b.date)),
  }))
}

const save = (table, key, id, row) =>
  unwrap(id ? supabase.from(table).update(row).eq(key, id) : supabase.from(table).insert(row))

export const addCat = (row) => unwrap(supabase.from('kucing').insert(row))
export const saveReminder = (catId, r) =>
  save('kucing_pengingat', 'id_pengingat', r.id, {
    id_kucing: catId,
    judul: r.title,
    waktu: r.time,
    frekuensi: r.frequency,
    status: r.checked,
  })
export const deleteReminder = (id) => unwrap(supabase.from('kucing_pengingat').delete().eq('id_pengingat', id))
export const saveActivity = (catId, a) =>
  save('kucing_aktivitas', 'id_aktivitas', a.id, {
    id_kucing: catId,
    judul: a.title,
    deskripsi: a.details,
    tanggal: a.date,
    waktu: a.timeInput,
    alarm: a.alarm,
  })
export const setAlarm = (id, alarm) => unwrap(supabase.from('kucing_aktivitas').update({ alarm }).eq('id_aktivitas', id))
export const getGuides = () => unwrap(supabase.from('panduan_rawat').select().order('id'))
