<template>
  <div class="sm-shell">
    <!-- Top bar minimal -->
    <header class="sm-topbar">
      <div class="sm-brand">
        <span class="sm-brand-mark" aria-hidden="true"><i class="fa-solid fa-paw"></i></span>
        <span class="sm-brand-name">AdoptMeow</span>
        <span class="sm-brand-badge">Verifikasi Shelter</span>
      </div>

      <div class="sm-topbar-right">
        <span class="sm-user-chip">
          <i class="fa-solid fa-user-circle"></i>
          <span>{{ auth.user?.email || auth.displayName }}</span>
        </span>
        <button
          type="button"
          class="sm-icon-btn"
          :title="isDarkMode ? 'Mode Terang' : 'Mode Gelap'"
          @click="toggleDarkMode"
        >
          <i :class="isDarkMode ? 'fa-solid fa-sun' : 'fa-solid fa-moon'"></i>
        </button>
        <button type="button" class="sm-btn sm-btn--outline sm-btn--sm" @click="handleLogout">
          <i class="fa-solid fa-right-from-bracket"></i> Keluar
        </button>
      </div>
    </header>

    <div class="sm-container">
      <!-- Banner bila migrasi belum dijalankan -->
      <div v-if="migrationMissing" class="sm-alert sm-alert--warning">
        <i class="fa-solid fa-database"></i>
        <div>
          <strong>Migrasi verifikasi shelter belum aktif di Supabase.</strong>
          <p>Admin perlu menjalankan <code>supabase/admin-verification-migration.sql</code> di SQL Editor Supabase agar fitur unggah bukti privat dapat digunakan.</p>
        </div>
      </div>

      <!-- Stepper 4 Langkah -->
      <section class="sm-stepper" aria-label="Tahapan verifikasi shelter">
        <div
          v-for="(step, idx) in steps"
          :key="step.label"
          class="sm-step"
          :class="stepClass(idx)"
        >
          <span class="sm-step-circle tabular-nums">
            <i v-if="stepClass(idx) === 'is-done'" class="fa-solid fa-check"></i>
            <template v-else>{{ idx + 1 }}</template>
          </span>
          <span class="sm-step-label">{{ step.label }}</span>
        </div>
      </section>

      <!-- Layout 2 kolom -->
      <div class="sm-grid">
        <!-- KOLOM KIRI: Dinamis 3 Kondisi -->
        <section class="sm-main-col">
          <!-- KONDISI 3: DITOLAK / PERLU PERBAIKAN -->
          <div v-if="auth.isRejectedShelter" class="sm-banner sm-banner--danger">
            <i class="fa-solid fa-circle-xmark"></i>
            <div>
              <strong>Pengajuan Ditolak / Perlu Perbaikan</strong>
              <p>{{ shelter?.catatan_admin || 'Admin meminta Anda melengkapi atau memperbaiki data bukti verifikasi shelter.' }}</p>
            </div>
          </div>

          <!-- KONDISI 2: MENUNGGU TINJAUAN ADMIN (READ-ONLY) -->
          <div v-if="showReadOnlyWaiting" class="sm-card">
            <div class="sm-banner sm-banner--warning" style="margin-bottom:20px;">
              <i class="fa-solid fa-hourglass-half"></i>
              <div>
                <strong>Pengajuan sedang ditinjau admin</strong>
                <p>
                  Terakhir dikirim pada
                  <strong>{{ formatDateTime(shelter?.submitted_at || shelter?.updated_at) }}</strong>.
                  Kami akan mengaktifkan dashboard shelter segera setelah disetujui.
                </p>
              </div>
            </div>

            <div class="sm-summary-list">
              <div class="sm-summary-row">
                <span>Nama Shelter</span>
                <strong>{{ shelter?.nama_shelter || '-' }}</strong>
              </div>
              <div class="sm-summary-row">
                <span>No. WhatsApp</span>
                <strong>{{ shelter?.phone || '-' }}</strong>
              </div>
              <div class="sm-summary-row">
                <span>Kota / Lokasi</span>
                <strong>{{ shelter?.lokasi || '-' }}</strong>
              </div>
              <div class="sm-summary-row">
                <span>Link Sosmed / Maps</span>
                <a
                  v-if="safeUrl(shelter?.link_sosmed)"
                  :href="safeUrl(shelter?.link_sosmed)"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="sm-link"
                >
                  {{ shelter?.link_sosmed }}
                </a>
                <strong v-else>-</strong>
              </div>
              <div class="sm-summary-row" style="flex-direction:column;align-items:flex-start;gap:4px;">
                <span>Deskripsi</span>
                <p style="font-size:14px;color:var(--ink-primary);">{{ shelter?.bio || '-' }}</p>
              </div>
            </div>

            <div class="sm-proof-previews" v-if="savedPhotoUrl || savedDocUrl">
              <div v-if="savedPhotoUrl" class="sm-saved-file">
                <span class="sm-file-label">Foto Bukti Tempat Shelter</span>
                <img :src="savedPhotoUrl" alt="Foto bukti shelter" class="sm-preview-img" />
              </div>
              <div v-if="savedDocUrl" class="sm-saved-file">
                <span class="sm-file-label">Dokumen Pendukung</span>
                <a :href="savedDocUrl" target="_blank" rel="noopener noreferrer" class="sm-btn sm-btn--outline sm-btn--sm">
                  <i class="fa-solid fa-file-arrow-down"></i> Lihat Dokumen
                </a>
              </div>
            </div>

            <p v-if="feedback" class="sm-feedback" :class="feedbackType === 'error' ? 'is-error' : 'is-success'">
              {{ feedback }}
            </p>

            <div class="sm-actions-row">
              <button type="button" class="sm-btn sm-btn--primary" :disabled="checking" @click="checkStatusNow">
                <i :class="checking ? 'fa-solid fa-spinner fa-spin' : 'fa-solid fa-rotate'"></i>
                {{ checking ? 'Memeriksa...' : 'Cek Status Sekarang' }}
              </button>
              <button type="button" class="sm-btn sm-btn--outline" @click="isEditingSubmitted = true">
                <i class="fa-solid fa-pen"></i> Ubah Berkas
              </button>
            </div>
          </div>

          <!-- KONDISI 1 & 3 (dan mode Ubah Berkas dari Kondisi 2): FORM PENGISIAN & UPLOAD -->
          <form v-else class="sm-card" @submit.prevent="handleSubmit">
            <h2 class="sm-card-title">
              {{ auth.isRejectedShelter ? 'Perbaiki & Ajukan Ulang Bukti Shelter' : 'Lengkapi Bukti Verifikasi Shelter' }}
            </h2>
            <p class="sm-card-sub">
              Pastikan informasi valid dan foto menampilkan area rawat kucing secara langsung agar admin dapat memverifikasi lebih cepat.
            </p>

            <div class="sm-form-grid">
              <label class="sm-field">
                <span>Nama Shelter *</span>
                <input v-model="form.nama_shelter" required maxlength="100" placeholder="Contoh: Rumah Kucing Harapan" />
              </label>
              <label class="sm-field">
                <span>No. WhatsApp *</span>
                <input v-model="form.phone" required maxlength="20" placeholder="081234567890" />
              </label>
              <label class="sm-field sm-field--full">
                <span>Kota / Lokasi *</span>
                <input v-model="form.lokasi" required maxlength="200" placeholder="Contoh: Bandung, Jawa Barat" />
              </label>
              <label class="sm-field sm-field--full">
                <span>Link Media Sosial / Google Maps *</span>
                <input v-model="form.link_sosmed" type="url" required maxlength="500" placeholder="https://instagram.com/..." />
              </label>
              <label class="sm-field sm-field--full">
                <span>Deskripsi Singkat Shelter</span>
                <textarea v-model="form.bio" rows="3" maxlength="1000" placeholder="Ceritakan jumlah kucing yang dirawat, kegiatan, atau jam operasional..."></textarea>
              </label>
            </div>

            <!-- Upload Foto Bukti (Wajib) -->
            <div class="sm-upload-group">
              <span class="sm-upload-title">Foto Bukti Tempat Shelter * <small>(JPG/PNG/WEBP, maks. 5 MB)</small></span>
              <div
                class="sm-dropzone"
                :class="{ 'is-dragover': dragPhoto }"
                @dragover.prevent="dragPhoto = true"
                @dragleave.prevent="dragPhoto = false"
                @drop.prevent="onDropFile($event, 'photo')"
                @click="photoInput?.click()"
              >
                <input ref="photoInput" type="file" accept="image/*" hidden @change="onPickFile($event, 'photo')" />
                <template v-if="photoPreview">
                  <img :src="photoPreview" alt="Pratinjau foto bukti" class="sm-preview-img" />
                  <div class="sm-file-meta">
                    <div>
                      <strong>{{ photoFile ? photoFile.name : 'Foto bukti tersimpan' }}</strong>
                      <small v-if="photoFile">{{ formatBytes(photoFile.size) }}</small>
                    </div>
                    <button type="button" class="sm-btn sm-btn--outline sm-btn--sm" @click.stop="clearFile('photo')">
                      Ganti / Hapus
                    </button>
                  </div>
                </template>
                <template v-else>
                  <i class="fa-solid fa-cloud-arrow-up sm-drop-icon"></i>
                  <strong>Seret &amp; lepas foto di sini atau klik untuk memilih</strong>
                  <span>Gunakan foto nyata area rawat / kandang kucing</span>
                </template>
              </div>
            </div>

            <!-- Upload Dokumen Pendukung (Opsional) -->
            <div class="sm-upload-group">
              <span class="sm-upload-title">Dokumen Legalitas / Pendukung <small>(Opsional, gambar atau PDF, maks. 5 MB)</small></span>
              <div
                class="sm-dropzone sm-dropzone--compact"
                :class="{ 'is-dragover': dragDoc }"
                @dragover.prevent="dragDoc = true"
                @dragleave.prevent="dragDoc = false"
                @drop.prevent="onDropFile($event, 'doc')"
                @click="docInput?.click()"
              >
                <input ref="docInput" type="file" accept="image/*,application/pdf" hidden @change="onPickFile($event, 'doc')" />
                <template v-if="docFile || existingDocPath">
                  <div class="sm-file-meta" style="width:100%;">
                    <div style="display:flex;align-items:center;gap:10px;">
                      <i class="fa-solid fa-file-shield" style="color:var(--accent-secondary);font-size:20px;"></i>
                      <div style="text-align:left;">
                        <strong>{{ docFile ? docFile.name : 'Dokumen pendukung tersimpan' }}</strong>
                        <small v-if="docFile">{{ formatBytes(docFile.size) }}</small>
                      </div>
                    </div>
                    <button type="button" class="sm-btn sm-btn--outline sm-btn--sm" @click.stop="clearFile('doc')">
                      Hapus
                    </button>
                  </div>
                </template>
                <template v-else>
                  <i class="fa-solid fa-paperclip"></i>
                  <span>Tambahkan surat keterangan / dokumentasi pendukung (opsional)</span>
                </template>
              </div>
            </div>

            <p class="sm-privacy-note">
              <i class="fa-solid fa-lock"></i> Berkas disimpan privat, hanya bisa dilihat admin.
            </p>

            <p v-if="feedback" class="sm-feedback" :class="feedbackType === 'error' ? 'is-error' : 'is-success'">
              {{ feedback }}
            </p>

            <div class="sm-actions-row">
              <button
                type="submit"
                class="sm-btn sm-btn--primary"
                :disabled="!canSubmit || submitting"
              >
                <i v-if="submitting" class="fa-solid fa-spinner fa-spin"></i>
                <i v-else class="fa-solid fa-paper-plane"></i>
                {{
                  submitting
                    ? 'Mengunggah & Mengirim...'
                    : auth.isRejectedShelter
                      ? 'Simpan & Ajukan Ulang'
                      : 'Kirim untuk Verifikasi'
                }}
              </button>
              <button
                v-if="auth.hasSubmittedShelterProof && !auth.isRejectedShelter"
                type="button"
                class="sm-btn sm-btn--outline"
                @click="isEditingSubmitted = false"
              >
                Batal Ubah
              </button>
            </div>
          </form>
        </section>

        <!-- KOLOM KANAN: Ringkasan Status, Checklist Live, Tips, Bantuan -->
        <aside class="sm-side-col">
          <div class="sm-side-card">
            <div class="sm-status-row">
              <span class="sm-side-label">Status Saat Ini</span>
              <span class="sm-status-badge" :class="statusBadgeClass">
                <i :class="statusBadgeIcon"></i> {{ statusBadgeLabel }}
              </span>
            </div>

            <h3 class="sm-side-heading">Checklist Kelengkapan</h3>
            <ul class="sm-checklist">
              <li v-for="item in checklist" :key="item.label" :class="{ 'is-done': item.done }">
                <i :class="item.done ? 'fa-solid fa-circle-check' : 'fa-regular fa-circle'"></i>
                <span>{{ item.label }}</span>
              </li>
            </ul>
          </div>

          <div class="sm-side-card sm-side-card--tips">
            <h3 class="sm-side-heading"><i class="fa-solid fa-lightbulb"></i> Tips Agar Cepat Disetujui</h3>
            <ul class="sm-tips-list">
              <li>Pastikan akun IG/TikTok/Google Maps tidak diprivat.</li>
              <li>Foto menampilkan area rawat atau kandang secara langsung.</li>
              <li>Gunakan nomor WhatsApp aktif agar admin mudah mengonfirmasi.</li>
            </ul>
          </div>

          <div class="sm-help-box">
            <i class="fa-solid fa-headset"></i>
            <p>
              Ada kendala atau pengajuan belum ditinjau? Hubungi admin AdoptMeow melalui kontak resmi.
            </p>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import {
  uploadVerificationFile,
  getMyVerificationSignedUrl,
  submitMyShelterVerification,
} from '@/services/shelterService'
import { isMigrationMissingError, safeExternalUrl } from '@/services/adminService'

const router = useRouter()
const auth = useAuthStore()

const isDarkMode = ref(document.documentElement.classList.contains('dark-mode'))
const shelter = computed(() => auth.shelterInfo)

const form = ref({
  nama_shelter: '',
  phone: '',
  lokasi: '',
  bio: '',
  link_sosmed: '',
})

const photoFile = ref(null)
const photoObjectUrl = ref('')
const existingPhotoPath = ref('')
const savedPhotoUrl = ref('')

const docFile = ref(null)
const existingDocPath = ref('')
const savedDocUrl = ref('')

const photoInput = ref(null)
const docInput = ref(null)
const dragPhoto = ref(false)
const dragDoc = ref(false)

const isEditingSubmitted = ref(false)
const submitting = ref(false)
const checking = ref(false)
const migrationMissing = ref(false)
const feedback = ref('')
const feedbackType = ref('success')

const steps = [
  { label: 'Akun Dibuat' },
  { label: 'Email Terkonfirmasi' },
  { label: 'Kirim Bukti' },
  { label: 'Disetujui Admin' },
]

function stepClass(idx) {
  if (idx === 0 || idx === 1) return 'is-done'
  if (idx === 2) {
    if (auth.hasSubmittedShelterProof && !auth.isRejectedShelter && !isEditingSubmitted.value) return 'is-done'
    return 'is-active'
  }
  if (idx === 3) {
    if (auth.isVerifiedShelter) return 'is-done'
    if (auth.hasSubmittedShelterProof && !auth.isRejectedShelter) return 'is-active'
  }
  return ''
}

const showReadOnlyWaiting = computed(
  () => !auth.isRejectedShelter && auth.hasSubmittedShelterProof && !isEditingSubmitted.value,
)

const photoPreview = computed(() => photoObjectUrl.value || savedPhotoUrl.value || '')

const checklist = computed(() => [
  {
    label: 'Nama & No. WhatsApp',
    done: Boolean(form.value.nama_shelter.trim() && form.value.phone.trim().length >= 8),
  },
  {
    label: 'Kota / Lokasi',
    done: Boolean(form.value.lokasi.trim()),
  },
  {
    label: 'Link Sosmed / Maps',
    done: Boolean(safeExternalUrl(form.value.link_sosmed)),
  },
  {
    label: 'Foto Tempat Shelter',
    done: Boolean(photoFile.value || existingPhotoPath.value),
  },
  {
    label: 'Dokumen Legalitas (Opsional)',
    done: Boolean(docFile.value || existingDocPath.value),
  },
])

const canSubmit = computed(() => checklist.value.slice(0, 4).every((i) => i.done))

const statusBadgeLabel = computed(() => {
  if (auth.isVerifiedShelter) return 'Disetujui'
  if (auth.isRejectedShelter) return 'Ditolak'
  if (auth.hasSubmittedShelterProof) return 'Menunggu Tinjauan'
  return 'Menunggu Bukti'
})

const statusBadgeClass = computed(() => {
  if (auth.isVerifiedShelter) return 'is-approved'
  if (auth.isRejectedShelter) return 'is-rejected'
  return 'is-pending'
})

const statusBadgeIcon = computed(() => {
  if (auth.isVerifiedShelter) return 'fa-solid fa-circle-check'
  if (auth.isRejectedShelter) return 'fa-solid fa-circle-xmark'
  return 'fa-solid fa-clock'
})

function safeUrl(v) {
  return safeExternalUrl(v)
}

function formatBytes(bytes) {
  if (!bytes) return ''
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

function formatDateTime(iso) {
  if (!iso) return '-'
  return new Date(iso).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })
}

function toggleDarkMode() {
  isDarkMode.value = !isDarkMode.value
  document.documentElement.classList.toggle('dark-mode', isDarkMode.value)
  localStorage.setItem('darkMode', String(isDarkMode.value))
}

function setFile(file, kind) {
  if (!file) return
  feedback.value = ''
  if (file.size > 5 * 1024 * 1024) {
    feedbackType.value = 'error'
    feedback.value = 'Ukuran file maksimal 5 MB.'
    return
  }
  if (kind === 'photo') {
    if (!file.type.startsWith('image/')) {
      feedbackType.value = 'error'
      feedback.value = 'Foto bukti harus berupa file gambar.'
      return
    }
    if (photoObjectUrl.value) URL.revokeObjectURL(photoObjectUrl.value)
    photoFile.value = file
    photoObjectUrl.value = URL.createObjectURL(file)
  } else {
    if (!file.type.startsWith('image/') && file.type !== 'application/pdf') {
      feedbackType.value = 'error'
      feedback.value = 'Dokumen pendukung harus berupa gambar atau PDF.'
      return
    }
    docFile.value = file
  }
}

function onPickFile(e, kind) {
  setFile(e.target.files?.[0], kind)
  e.target.value = ''
}

function onDropFile(e, kind) {
  dragPhoto.value = false
  dragDoc.value = false
  setFile(e.dataTransfer?.files?.[0], kind)
}

function clearFile(kind) {
  if (kind === 'photo') {
    if (photoObjectUrl.value) URL.revokeObjectURL(photoObjectUrl.value)
    photoObjectUrl.value = ''
    photoFile.value = null
    existingPhotoPath.value = ''
    savedPhotoUrl.value = ''
  } else {
    docFile.value = null
    existingDocPath.value = ''
    savedDocUrl.value = ''
  }
}

async function hydrateFromShelter() {
  const s = auth.shelterInfo
  if (!s) return
  form.value = {
    nama_shelter: s.nama_shelter || '',
    phone: s.phone || '',
    lokasi: s.lokasi || '',
    bio: s.bio || '',
    link_sosmed: s.link_sosmed || '',
  }
  existingPhotoPath.value = s.foto_bukti || ''
  existingDocPath.value = s.dokumen_pendukung || ''

  if (existingPhotoPath.value) {
    savedPhotoUrl.value = (await getMyVerificationSignedUrl(existingPhotoPath.value)) || ''
  }
  if (existingDocPath.value) {
    savedDocUrl.value = (await getMyVerificationSignedUrl(existingDocPath.value)) || ''
  }
}

onMounted(async () => {
  await hydrateFromShelter()
})

async function handleSubmit() {
  if (!canSubmit.value || !auth.user) return
  submitting.value = true
  feedback.value = ''
  try {
    let fotoPath = existingPhotoPath.value || null
    let docPath = existingDocPath.value || ''

    if (photoFile.value) {
      fotoPath = await uploadVerificationFile(auth.user.id, photoFile.value, 'foto-bukti')
    }
    if (docFile.value) {
      docPath = await uploadVerificationFile(auth.user.id, docFile.value, 'dokumen')
    }

    await submitMyShelterVerification({
      ...form.value,
      foto_bukti: fotoPath,
      dokumen_pendukung: docPath,
    })

    photoFile.value = null
    docFile.value = null
    isEditingSubmitted.value = false
    await auth.refreshProfile()
    await hydrateFromShelter()
    feedbackType.value = 'success'
    feedback.value = 'Bukti verifikasi berhasil dikirim! Pengajuan Anda sedang menunggu tinjauan admin.'
  } catch (err) {
    if (isMigrationMissingError(err)) {
      migrationMissing.value = true
    }
    feedbackType.value = 'error'
    feedback.value = err.message || 'Gagal mengirim bukti verifikasi.'
  } finally {
    submitting.value = false
  }
}

async function checkStatusNow() {
  checking.value = true
  feedback.value = ''
  try {
    await auth.refreshProfile()
    if (auth.isVerifiedShelter) {
      sessionStorage.setItem('adoptmeow_shelter_verified_toast', '1')
      router.push('/app/home')
      return
    }
    if (auth.isRejectedShelter) {
      await hydrateFromShelter()
      feedbackType.value = 'error'
      feedback.value = 'Pengajuan Anda membutuhkan perbaikan. Silakan periksa alasan dari admin di atas.'
      return
    }
    feedbackType.value = 'success'
    feedback.value = 'Status masih menunggu tinjauan admin. Silakan cek kembali beberapa saat lagi.'
  } finally {
    checking.value = false
  }
}

async function handleLogout() {
  await auth.logout()
  router.push('/')
}
</script>

<style scoped>
.sm-shell {
  width: 100%;
  min-height: 100vh;
  background: var(--bg-main);
  color: var(--ink-primary);
}

.sm-topbar {
  position: sticky;
  top: 0;
  z-index: 50;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  padding: 14px clamp(1rem, 4vw, 2rem);
  background: var(--bg-glass);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--border-subtle);
}

.sm-brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}

.sm-brand-mark {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  background: var(--accent-primary);
  color: #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.sm-brand-name {
  font-family: var(--font-display);
  font-weight: 800;
  font-size: 18px;
}

.sm-brand-badge {
  padding: 3px 10px;
  border-radius: var(--radius-pill);
  background: var(--accent-secondary-soft);
  color: var(--accent-secondary);
  font-size: 11px;
  font-weight: 700;
}

.sm-topbar-right {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.sm-user-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: var(--radius-pill);
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  font-size: 12.5px;
  color: var(--ink-secondary);
}

.sm-icon-btn {
  width: 36px;
  height: 36px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface);
  color: var(--ink-primary);
  cursor: pointer;
}

.sm-container {
  width: 100%;
  max-width: 960px;
  margin-inline: auto;
  padding: 28px clamp(1rem, 3vw, 1.5rem) 56px;
}

/* Stepper */
.sm-stepper {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-bottom: 24px;
  padding: 18px 20px;
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-xl);
}

.sm-step {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--ink-muted);
  font-size: 13px;
  font-weight: 600;
}

.sm-step-circle {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--bg-surface-alt);
  border: 1px solid var(--border-strong);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 800;
  flex-shrink: 0;
}

.sm-step.is-done {
  color: var(--accent-secondary);
}

.sm-step.is-done .sm-step-circle {
  background: var(--accent-secondary);
  border-color: var(--accent-secondary);
  color: #fff;
}

.sm-step.is-active {
  color: var(--ink-primary);
  font-weight: 700;
}

.sm-step.is-active .sm-step-circle {
  background: var(--accent-primary);
  border-color: var(--accent-primary);
  color: #fff;
}

/* Two-column layout */
.sm-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.85fr) minmax(260px, 1fr);
  gap: 20px;
  align-items: start;
}

.sm-card,
.sm-side-card {
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-xl);
  padding: 24px;
  box-shadow: var(--shadow-xs);
}

.sm-side-col {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.sm-card-title {
  font-size: 21px;
  font-weight: 800;
  margin-bottom: 6px;
}

.sm-card-sub {
  font-size: 13.5px;
  color: var(--ink-secondary);
  margin-bottom: 20px;
  line-height: 1.55;
}

.sm-form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 14px;
}

.sm-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 12.5px;
  font-weight: 700;
  color: var(--ink-secondary);
}

.sm-field--full {
  grid-column: 1 / -1;
}

.sm-field input,
.sm-field textarea {
  padding: 10px 12px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface-alt);
  color: var(--ink-primary);
  font-size: 14px;
}

/* Upload */
.sm-upload-group {
  margin-top: 18px;
}

.sm-upload-title {
  display: block;
  font-size: 13px;
  font-weight: 700;
  color: var(--ink-primary);
  margin-bottom: 8px;
}

.sm-upload-title small {
  font-weight: 500;
  color: var(--ink-muted);
}

.sm-dropzone {
  border: 1.5px dashed var(--border-strong);
  border-radius: var(--radius-lg);
  padding: 20px;
  text-align: center;
  background: var(--bg-main);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  color: var(--ink-secondary);
  font-size: 13px;
  transition: border-color var(--transition-fast), background-color var(--transition-fast);
}

.sm-dropzone--compact {
  padding: 14px 16px;
  flex-direction: row;
  justify-content: center;
}

.sm-dropzone.is-dragover,
.sm-dropzone:hover {
  border-color: var(--accent-primary);
  background: var(--accent-primary-soft);
}

.sm-drop-icon {
  font-size: 26px;
  color: var(--accent-primary);
}

.sm-preview-img {
  width: 100%;
  max-height: 240px;
  object-fit: cover;
  border-radius: var(--radius-md);
}

.sm-file-meta {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-top: 8px;
  font-size: 12.5px;
  color: var(--ink-primary);
}

.sm-file-meta small {
  display: block;
  color: var(--ink-muted);
}

.sm-privacy-note {
  margin-top: 14px;
  font-size: 12px;
  color: var(--ink-muted);
  display: flex;
  align-items: center;
  gap: 6px;
}

/* Status Banners & Badges (high contrast light & dark) */
.sm-alert,
.sm-banner {
  display: flex;
  gap: 12px;
  padding: 14px 16px;
  border-radius: var(--radius-lg);
  margin-bottom: 18px;
  font-size: 13.5px;
  line-height: 1.5;
}

.sm-alert--warning,
.sm-banner--warning {
  background: var(--status-warning-bg);
  color: var(--status-warning-text);
  border: 1px solid rgba(245, 184, 65, 0.45);
}

.sm-banner--danger {
  background: var(--status-danger-bg);
  color: var(--status-danger-text);
  border: 1px solid rgba(235, 96, 86, 0.4);
}

.sm-status-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 18px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--border-subtle);
}

.sm-side-label {
  font-size: 12px;
  font-weight: 700;
  color: var(--ink-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.sm-status-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  border-radius: var(--radius-pill);
  font-size: 12px;
  font-weight: 800;
}

.sm-status-badge.is-pending {
  background: var(--status-warning-bg);
  color: var(--status-warning-text);
}

.sm-status-badge.is-approved {
  background: var(--status-success-bg);
  color: var(--status-success-text);
}

.sm-status-badge.is-rejected {
  background: var(--status-danger-bg);
  color: var(--status-danger-text);
}

.sm-side-heading {
  font-size: 14.5px;
  font-weight: 700;
  margin-bottom: 12px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.sm-checklist {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 10px;
  font-size: 13.5px;
  color: var(--ink-secondary);
}

.sm-checklist li {
  display: flex;
  align-items: center;
  gap: 9px;
}

.sm-checklist li.is-done {
  color: var(--ink-primary);
  font-weight: 600;
}

.sm-checklist li.is-done i {
  color: var(--accent-secondary);
}

.sm-side-card--tips {
  background: var(--bg-surface-alt);
}

.sm-tips-list {
  padding-left: 18px;
  font-size: 13px;
  color: var(--ink-secondary);
  display: flex;
  flex-direction: column;
  gap: 6px;
  line-height: 1.5;
}

.sm-help-box {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 14px 16px;
  border-radius: var(--radius-lg);
  border: 1px dashed var(--border-strong);
  font-size: 12.5px;
  color: var(--ink-secondary);
  line-height: 1.5;
}

.sm-summary-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 18px;
}

.sm-summary-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--border-subtle);
  font-size: 13.5px;
}

.sm-summary-row span {
  color: var(--ink-muted);
}

.sm-link {
  color: var(--accent-secondary);
  font-weight: 700;
  text-decoration: none;
  word-break: break-all;
}

.sm-proof-previews {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-bottom: 18px;
}

.sm-file-label {
  display: block;
  font-size: 12px;
  font-weight: 700;
  color: var(--ink-muted);
  margin-bottom: 6px;
}

.sm-feedback {
  margin-top: 14px;
  padding: 10px 14px;
  border-radius: var(--radius-md);
  font-size: 13px;
  font-weight: 600;
}

.sm-feedback.is-success {
  background: var(--status-success-bg);
  color: var(--status-success-text);
}

.sm-feedback.is-error {
  background: var(--status-danger-bg);
  color: var(--status-danger-text);
}

.sm-actions-row {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 20px;
}

.sm-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 18px;
  border-radius: var(--radius-md);
  border: 1px solid transparent;
  font-size: 13.5px;
  font-weight: 700;
  cursor: pointer;
  text-decoration: none;
}

.sm-btn--sm {
  padding: 6px 12px;
  font-size: 12px;
}

.sm-btn--primary {
  background: var(--accent-primary);
  color: #fff;
}

.sm-btn--primary:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.sm-btn--outline {
  background: var(--bg-surface);
  color: var(--ink-primary);
  border-color: var(--border-strong);
}

@media (max-width: 820px) {
  .sm-grid {
    grid-template-columns: 1fr;
  }

  .sm-stepper {
    grid-template-columns: repeat(2, 1fr);
  }

  .sm-form-grid {
    grid-template-columns: 1fr;
  }
}
</style>
