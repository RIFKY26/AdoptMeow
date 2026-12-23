import { supabase } from '@/lib/supabase';

export const STORAGE_BUCKET = 'adoptmeow-images';
const MAX_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

/**
 * Mengembalikan URL gambar publik bila sudah absolut (http/https/blob/data).
 * Path lokal relatif web seperti "/image/adopsi/kucing 1.png" mengembalikan null
 * agar komponen mobile menampilkan placeholder ikon kucing yang rapi (tanpa menyalin gambar besar).
 */
export function resolveImageUrl(value?: string | null): string | null {
  if (!value) return null;
  if (/^(https?:|blob:|data:|file:)/.test(value)) return value;
  return null;
}

export interface LocalPickedImage {
  uri: string;
  mimeType?: string | null;
  fileName?: string | null;
  fileSize?: number | null;
}

function guessMime(image: LocalPickedImage): string {
  if (image.mimeType && ALLOWED_MIME.includes(image.mimeType)) return image.mimeType;
  const lower = (image.fileName || image.uri).toLowerCase();
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.gif')) return 'image/gif';
  return 'image/jpeg';
}

function extFromMime(mime: string): string {
  const part = mime.split('/')[1];
  return part === 'jpeg' ? 'jpg' : part || 'jpg';
}

function randomId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Upload foto ke bucket Supabase Storage `adoptmeow-images` di dalam folder `<uid>/<folder>/...`
 * sesuai policy RLS `adoptmeow_unggah`.
 */
export async function uploadImageFromUri(
  image: LocalPickedImage,
  folder: 'lapor' | 'profil' | 'kucing' | 'adopsi' | 'donasi',
): Promise<string> {
  const mimeType = guessMime(image);
  if (!ALLOWED_MIME.includes(mimeType)) {
    throw new Error('File harus berupa gambar JPG, PNG, WEBP, atau GIF.');
  }
  if (image.fileSize && image.fileSize > MAX_SIZE_BYTES) {
    throw new Error('Ukuran gambar maksimal 5 MB.');
  }

  const { data } = await supabase.auth.getUser();
  if (!data.user) {
    throw new Error('Silakan login terlebih dahulu.');
  }

  const response = await fetch(image.uri);
  const blob = await response.blob();
  if (blob.size > MAX_SIZE_BYTES) {
    throw new Error('Ukuran gambar maksimal 5 MB.');
  }

  const path = `${data.user.id}/${folder}/${randomId()}.${extFromMime(mimeType)}`;
  const { error } = await supabase.storage.from(STORAGE_BUCKET).upload(path, blob, {
    contentType: mimeType,
    upsert: false,
  });
  if (error) throw new Error(error.message);

  return supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path).data.publicUrl;
}
