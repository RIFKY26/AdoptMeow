import { supabase } from '@/lib/supabase'

const VERIFICATION_BUCKET = 'shelter-verifications'

export function isMigrationMissingError(err) {
  const msg = String(err?.message || err || '')
  return /does not exist|schema cache|Could not find the function|admin_list_shelter_requests|admin_review_shelter|submit_my_shelter_verification|status_verifikasi/i.test(
    msg,
  )
}

export async function listShelterRequests() {
  const { data, error } = await supabase.rpc('admin_list_shelter_requests')
  if (error) throw error
  return data ?? []
}

export async function reviewShelterRequest(idShelter, keputusan, catatan = '') {
  const { data, error } = await supabase.rpc('admin_review_shelter', {
    p_id_shelter: idShelter,
    p_keputusan: keputusan,
    p_catatan: catatan?.trim() || null,
  })
  if (error) throw error
  return data
}

export async function getVerificationSignedUrl(path, expiresIn = 300) {
  if (!path) return null
  const { data, error } = await supabase.storage
    .from(VERIFICATION_BUCKET)
    .createSignedUrl(path, expiresIn)
  if (error) return null
  return data?.signedUrl || null
}

export function safeExternalUrl(value) {
  const raw = String(value || '').trim()
  if (!raw) return null
  if (/^https?:\/\//i.test(raw)) return raw
  return null
}

export function whatsappUrl(phone) {
  const digits = String(phone || '').replace(/[^0-9]/g, '')
  if (!digits) return null
  const normalized = digits.startsWith('0') ? '62' + digits.slice(1) : digits
  return `https://wa.me/${normalized}`
}
