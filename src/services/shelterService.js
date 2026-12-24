import { supabase, unwrap } from '@/lib/supabase'
import { imageUrl } from './storageService'

const VERIFICATION_BUCKET = 'shelter-verifications'
const MAX_VERIF_SIZE = 5 * 1024 * 1024

// ===== Bukti Verifikasi Shelter (Bucket Privat) =====
export async function uploadVerificationFile(userId, file, kind = 'foto-bukti') {
  if (!file) throw new Error('File tidak valid.')
  const isImage = file.type?.startsWith('image/')
  const isPdf = file.type === 'application/pdf'
  if (kind === 'foto-bukti' && !isImage) {
    throw new Error('Foto bukti tempat shelter harus berupa gambar (JPG, PNG, WEBP, atau GIF).')
  }
  if (kind === 'dokumen' && !isImage && !isPdf) {
    throw new Error('Dokumen pendukung harus berupa gambar atau PDF.')
  }
  if (file.size > MAX_VERIF_SIZE) {
    throw new Error('Ukuran file maksimal 5 MB.')
  }
  const ext = (file.name?.split('.').pop() || (isPdf ? 'pdf' : 'jpg')).toLowerCase().replace(/[^a-z0-9]/g, '')
  const path = `${userId}/${kind}-${Date.now()}.${ext || 'bin'}`
  const { error } = await supabase.storage
    .from(VERIFICATION_BUCKET)
    .upload(path, file, { contentType: file.type, upsert: true })
  if (error) throw error
  return path
}

export async function getMyVerificationSignedUrl(path, expiresIn = 300) {
  if (!path) return null
  const { data, error } = await supabase.storage
    .from(VERIFICATION_BUCKET)
    .createSignedUrl(path, expiresIn)
  if (error) return null
  return data?.signedUrl || null
}

export async function submitMyShelterVerification(payload) {
  const { data, error } = await supabase.rpc('submit_my_shelter_verification', {
    p_nama_shelter: payload.nama_shelter,
    p_phone: payload.phone,
    p_lokasi: payload.lokasi,
    p_bio: payload.bio,
    p_link_sosmed: payload.link_sosmed,
    p_foto_bukti: payload.foto_bukti || null,
    p_dokumen_pendukung: payload.dokumen_pendukung ?? null,
  })
  if (error) throw error
  return data
}

// ===== Profil Shelter =====
export const getMyShelter = (userId) =>
  unwrap(
    supabase
      .from('shelter')
      .select('*')
      .eq('id_user', userId)
      .maybeSingle(),
  )

export async function updateMyShelter(userId, payload) {
  const row = {
    nama_shelter: payload.nama_shelter.trim(),
    bio: payload.bio?.trim() || null,
    phone: payload.phone?.trim() || null,
    lokasi: payload.lokasi?.trim() || null,
    ...(payload.foto !== undefined ? { foto: payload.foto } : {}),
  }
  const updated = await unwrap(
    supabase.from('shelter').update(row).eq('id_user', userId).select().single(),
  )
  // Sinkronkan profiles.nama / username agar konsisten di seluruh aplikasi
  await supabase
    .from('profiles')
    .update({ nama: row.nama_shelter, username: row.nama_shelter, phone: row.phone })
    .eq('id', userId)
  return updated
}

// ===== KPI Operasional Beranda Shelter =====
export async function getShelterDashboardStats(shelterId) {
  const [cats, campaigns, reports] = await Promise.all([
    unwrap(
      supabase
        .from('adopsi')
        .select('id_adopsi, status_adopsi, headline')
        .eq('id_shelter', shelterId),
    ),
    unwrap(
      supabase
        .from('donasi')
        .select('id_donasi, headline, target_donasi, terkumpul')
        .eq('id_shelter', shelterId),
    ),
    unwrap(
      supabase
        .from('lapor')
        .select('id_lapor, headline, lokasi, status_lapor, id_shelter, id_adopter, created_at')
        .order('created_at', { ascending: false })
        .limit(50),
    ),
  ])

  const catIds = (cats ?? []).map((c) => c.id_adopsi)
  let applications = []
  if (catIds.length > 0) {
    applications = await unwrap(
      supabase
        .from('pengajuan_adopsi')
        .select('id_pengajuan, id_adopsi, id_adopter, status, created_at, adopsi(headline)')
        .in('id_adopsi', catIds)
        .order('created_at', { ascending: false }),
    )
  }

  const readyCats = (cats ?? []).filter((c) => c.status_adopsi === 'Belum Diadopsi').length
  const adoptedCats = (cats ?? []).filter((c) => c.status_adopsi === 'Sudah Diadopsi').length
  const pendingApps = (applications ?? []).filter(
    (a) => a.status !== 'Adopsi Disetujui' && a.status !== 'Ditolak',
  ).length
  const totalFunds = (campaigns ?? []).reduce((sum, d) => sum + Number(d.terkumpul || 0), 0)
  const pendingReports = (reports ?? []).filter((r) => r.status_lapor === 'Menunggu Tindakan').length

  return {
    readyCats,
    adoptedCats,
    totalCats: (cats ?? []).length,
    pendingApps,
    totalApps: (applications ?? []).length,
    activeCampaigns: (campaigns ?? []).length,
    totalFunds,
    pendingReports,
    latestApps: (applications ?? []).slice(0, 5),
    latestReports: (reports ?? []).slice(0, 5),
  }
}

// ===== CRUD Adopsi Shelter =====
const ADOPSI_SELECT = `*, ras:jenis_kucing(jenis_kucing), gender:jenis_kelamin(jenis_kelamin), kondisi:kondisi_kucing(kondisi_kucing)`

export async function getShelterCats(shelterId) {
  const rows = await unwrap(
    supabase
      .from('adopsi')
      .select(ADOPSI_SELECT)
      .eq('id_shelter', shelterId)
      .order('id_adopsi', { ascending: false }),
  )
  return (rows ?? []).map((a) => ({
    ...a,
    image: imageUrl(a.foto_adopsi),
    breedLabel: a.ras?.jenis_kucing ?? '-',
    genderLabel: a.gender?.jenis_kelamin ?? '-',
    conditionLabel: a.kondisi?.kondisi_kucing ?? '-',
  }))
}

export const createShelterCat = (row) => unwrap(supabase.from('adopsi').insert(row).select().single())
export const updateShelterCat = (id, row) =>
  unwrap(supabase.from('adopsi').update(row).eq('id_adopsi', id).select().single())
export const deleteShelterCat = (id) =>
  unwrap(supabase.from('adopsi').delete().eq('id_adopsi', id))

// ===== Pengajuan Adopsi Masuk =====
export async function getShelterApplications(shelterId) {
  const cats = await unwrap(
    supabase.from('adopsi').select('id_adopsi').eq('id_shelter', shelterId),
  )
  const catIds = (cats ?? []).map((c) => c.id_adopsi)
  if (!catIds.length) return []

  return unwrap(
    supabase
      .from('pengajuan_adopsi')
      .select(
        '*, adopsi(id_adopsi, headline, foto_adopsi), adopter:profiles(id, nama, username, phone, alamat)',
      )
      .in('id_adopsi', catIds)
      .order('created_at', { ascending: false }),
  )
}

export const updateApplicationStatus = (idPengajuan, status) =>
  unwrap(
    supabase
      .from('pengajuan_adopsi')
      .update({ status })
      .eq('id_pengajuan', idPengajuan)
      .select()
      .single(),
  )

// ===== CRUD Donasi Shelter =====
export async function getShelterCampaigns(shelterId) {
  const rows = await unwrap(
    supabase
      .from('donasi')
      .select('*')
      .eq('id_shelter', shelterId)
      .order('id_donasi', { ascending: false }),
  )
  return (rows ?? []).map((d) => ({
    ...d,
    image: imageUrl(d.foto_donasi),
    progress: Math.min(100, (Number(d.terkumpul || 0) / Math.max(1, Number(d.target_donasi || 1))) * 100),
  }))
}

export const createShelterCampaign = (row) =>
  unwrap(supabase.from('donasi').insert(row).select().single())
export const updateShelterCampaign = (id, row) =>
  unwrap(supabase.from('donasi').update(row).eq('id_donasi', id).select().single())
export const deleteShelterCampaign = (id) =>
  unwrap(supabase.from('donasi').delete().eq('id_donasi', id))

export async function getShelterIncomingDonations(shelterId) {
  const camps = await unwrap(
    supabase.from('donasi').select('id_donasi').eq('id_shelter', shelterId),
  )
  const campIds = (camps ?? []).map((c) => c.id_donasi)
  if (!campIds.length) return []

  return unwrap(
    supabase
      .from('pembayaran_donasi')
      .select('*, donasi(headline), metode:metode_pembayaran(metode_pembayaran)')
      .in('id_donasi', campIds)
      .order('created_at', { ascending: false }),
  )
}

// ===== Laporan Masuk Shelter =====
export async function getShelterReports() {
  const rows = await unwrap(
    supabase
      .from('lapor')
      .select(
        '*, ras:jenis_kucing(jenis_kucing), gender:jenis_kelamin(jenis_kelamin), kondisiRef:kondisi_kucing(kondisi_kucing), shelter(nama_shelter)',
      )
      .order('created_at', { ascending: false })
      .limit(100),
  )
  return (rows ?? []).map((r) => ({
    ...r,
    image: imageUrl(r.foto_lapor),
    rasLabel: r.ras?.jenis_kucing ?? '-',
    genderLabel: r.gender?.jenis_kelamin ?? '-',
    kondisiLabel: r.kondisiRef?.kondisi_kucing ?? '-',
    shelterName: r.shelter?.nama_shelter ?? '',
    dateLabel: new Date(r.created_at).toLocaleDateString('id-ID', { dateStyle: 'medium' }),
  }))
}

export const updateReportStatus = (idLapor, status_lapor, id_shelter) =>
  unwrap(
    supabase
      .from('lapor')
      .update({ status_lapor, id_shelter })
      .eq('id_lapor', idLapor)
      .select()
      .single(),
  )
