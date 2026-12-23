import { supabase, unwrap } from '@/lib/supabase'

const BUCKET = 'adoptmeow-images'

export function imageUrl(value, fallback = '/image/adopsi/image.png') {
  if (!value) return fallback
  return /^(https?:|blob:|\/)/.test(value) ? value : `/image/${value}`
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
