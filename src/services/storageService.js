import { supabase, unwrap } from '@/lib/supabase'

const BUCKET = 'adoptmeow-images'

export function imageUrl(value, fallback = '') {
  if (!value) return fallback
  return /^(https?:|blob:|data:|\/)/.test(value) ? value : `/image/${value}`
}

/**
 * Mengembalikan URL avatar hanya bila benar-benar ada (uploaded ke Storage / URL publik).
 * Jika kosong/null atau merupakan path demo lama, kembalikan null agar komponen
 * menampilkan avatar inisial nama yang bersih (bukan foto bangunan/anime acak).
 */
export function avatarUrl(value) {
  if (!value) return null
  const str = String(value).trim()
  if (!str) return null
  if (
    str.includes('/image/adopsi/image.png') ||
    str.includes('/image/donasi/image.png') ||
    str.includes('/image/image_profile.png') ||
    str.includes('/image/peringkat/')
  ) {
    return null
  }
  return /^(https?:|blob:|data:)/.test(str) ? str : null
}

export function getInitials(name = '', fallback = 'AM') {
  const clean = String(name || '').trim()
  if (!clean) return fallback
  const parts = clean.split(/\s+/).filter(Boolean)
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase()
  return clean.slice(0, 2).toUpperCase()
}

export function checkImage(file) {
  if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type))
    return 'File harus berupa gambar JPG, PNG, WEBP, atau GIF.'
  if (file.size > 5 * 1024 * 1024) return 'Ukuran gambar maksimal 5 MB.'
  return ''
}

export async function uploadImage(file, folder) {
  const problem = checkImage(file)
  if (problem) throw new Error(problem)
  const { data } = await supabase.auth.getUser()
  if (!data.user) throw new Error('Silakan login terlebih dahulu.')
  const path = `${data.user.id}/${folder}/${crypto.randomUUID()}.${file.type.split('/')[1]}`
  await unwrap(supabase.storage.from(BUCKET).upload(path, file))
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
}
