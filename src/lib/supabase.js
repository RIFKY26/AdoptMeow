import { createClient } from '@supabase/supabase-js'

// Ganti bila tabel dipindah ke schema lain (lihat komentar di supabase/schema.sql)
const DB_SCHEMA = 'public'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

function isSecretKey(k = '') {
  if (k.startsWith('sb_secret_')) return true
  try {
    return JSON.parse(atob(k.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).role === 'service_role'
  } catch {
    return false
  }
}

export const configError =
  !url || !key || url.includes('your-project-ref')
    ? 'Supabase belum dikonfigurasi. Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY di .env (lokal) atau Environment Variables (Vercel), lalu build ulang.'
    : isSecretKey(key)
      ? 'VITE_SUPABASE_ANON_KEY berisi secret/service_role key. Ganti dengan anon key dan segera rotasi key tersebut.'
      : ''

if (configError) console.warn('[AdoptMeow] ' + configError)

export const supabase = createClient(
  configError ? 'https://belum-dikonfigurasi.invalid' : url,
  configError ? 'belum-dikonfigurasi' : key,
  { db: { schema: DB_SCHEMA } },
)

/** Ambil data dari hasil query Supabase, lempar error bila gagal */
export async function unwrap(query) {
  const { data, error } = await query
  if (error) throw error
  return data
}
