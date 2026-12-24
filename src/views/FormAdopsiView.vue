<template>
  <main class="fa-page">
    <div class="main-header">
      <h1>Pengisian Formulir Adopsi</h1>
      <span class="breadcrumb">ADOPSI / FORMULIR ADOPSI</span>
    </div>

    <p v-if="loading" class="state-msg"><i class="fa-solid fa-spinner fa-spin"></i> Memuat data kucing...</p>
    <p v-if="error" class="state-msg error">{{ error }}</p>

    <div v-if="!loading && !error && !currentCat" class="fa-empty">
      <h2>Kucing Tidak Ditemukan</h2>
      <router-link to="/adopsi" class="adu-btn-primary" style="margin-top:12px;">Kembali ke Daftar Adopsi</router-link>
    </div>

    <div v-else-if="currentCat" class="fa-grid">
      <!-- Kolom Kiri (Sticky): Identitas Kucing Lengkap -->
      <aside class="fa-cat-card">
        <div class="fa-cat-media">
          <img :src="currentCat.image || fallbackCat" :alt="currentCat.name" @error="onImgErr" />
        </div>

        <div class="fa-cat-body">
          <div class="fa-cat-eyebrow">Identitas Kucing</div>
          <h2>{{ currentCat.name }}</h2>

          <!-- Grid spesifikasi lengkap: Gender, Ras, Usia, Kondisi -->
          <div class="fa-spec-grid">
            <div class="fa-spec-item">
              <span>Jenis Kelamin</span>
              <strong><i :class="currentCat.tags.genderIcon"></i> {{ currentCat.tags.gender }}</strong>
            </div>
            <div class="fa-spec-item">
              <span>Ras / Jenis</span>
              <strong><i class="fa-solid fa-paw"></i> {{ currentCat.tags.breed }}</strong>
            </div>
            <div class="fa-spec-item">
              <span>Usia</span>
              <strong class="tabular-nums"><i class="fa-regular fa-calendar"></i> {{ ageLabel }}</strong>
            </div>
            <div class="fa-spec-item">
              <span>Kondisi</span>
              <strong class="fa-health-text"><i class="fa-solid fa-heart-pulse"></i> {{ currentCat.tags.health }}</strong>
            </div>
          </div>

          <!-- Kartu Shelter bersih (inisial bila belum upload foto) -->
          <div class="fa-shelter-card">
            <img
              v-if="currentCat.shelter.avatar && !shelterImgBroken"
              :src="currentCat.shelter.avatar"
              :alt="currentCat.shelter.name"
              class="fa-shelter-avatar"
              @error="shelterImgBroken = true"
            />
            <span v-else class="fa-shelter-initials">
              {{ getInitials(currentCat.shelter.name, 'SH') }}
            </span>
            <div style="flex:1;min-width:0;">
              <strong>{{ currentCat.shelter.name }}</strong>
              <span><i class="fa-solid fa-location-dot"></i> {{ currentCat.shelter.location }}</span>
            </div>
          </div>

          <div class="fa-desc-box">
            <h4>Deskripsi Lengkap</h4>
            <p>{{ currentCat.description }}</p>
          </div>

          <button type="button" @click="openChat" class="fa-chat-btn">
            <i class="fa-solid fa-comments"></i> Hubungi Shelter
          </button>
        </div>
      </aside>

      <!-- Kolom Kanan: Stepper & Form -->
      <section class="fa-form-card">
        <div class="fa-stepper">
          <div class="fa-step" :class="{ 'is-active': currentStep === 'informasi', 'is-done': currentStep !== 'informasi' }">
            <span class="tabular-nums">1</span> Informasi
          </div>
          <div class="fa-step" :class="{ 'is-active': currentStep === 'verifikasi', 'is-done': currentStep === 'adopsi' }">
            <span class="tabular-nums">2</span> Verifikasi
          </div>
          <div class="fa-step" :class="{ 'is-active': currentStep === 'adopsi', 'is-done': currentStep === 'adopsi' }">
            <span class="tabular-nums">3</span> Adopsi
          </div>
        </div>

        <div v-if="currentStep === 'informasi'" class="fa-step-body">
          <h3>Formulir Kesiapan Adopsi</h3>
          <p class="fa-sub">Jawab singkat pertanyaan di bawah agar shelter dapat meninjau kesiapanmu.</p>

          <form @submit.prevent="submitForm" class="fa-form">
            <div class="fa-question">
              <label class="fa-q-label">Apakah sebelumnya sudah pernah merawat kucing?</label>
              <div class="fa-radio-row">
                <label class="fa-radio-card" :class="{ 'is-checked': formData.pernahRawat === 'pernah' }">
                  <input type="radio" name="pernah-rawat" value="pernah" v-model="formData.pernahRawat" required />
                  <span>Pernah</span>
                </label>
                <label class="fa-radio-card" :class="{ 'is-checked': formData.pernahRawat === 'belum' }">
                  <input type="radio" name="pernah-rawat" value="belum" v-model="formData.pernahRawat" />
                  <span>Belum</span>
                </label>
              </div>
            </div>

            <div class="fa-question">
              <label class="fa-q-label">Apakah penghasilan cukup untuk merawat kucing?</label>
              <div class="fa-radio-row">
                <label class="fa-radio-card" :class="{ 'is-checked': formData.cukupUang === 'cukup' }">
                  <input type="radio" name="cukup-uang" value="cukup" v-model="formData.cukupUang" required />
                  <span>Cukup</span>
                </label>
                <label class="fa-radio-card" :class="{ 'is-checked': formData.cukupUang === 'tidak' }">
                  <input type="radio" name="cukup-uang" value="tidak" v-model="formData.cukupUang" />
                  <span>Tidak</span>
                </label>
              </div>
            </div>

            <div class="fa-question">
              <label class="fa-q-label">Apakah ada waktu luang untuk merawat kucing?</label>
              <div class="fa-radio-row">
                <label class="fa-radio-card" :class="{ 'is-checked': formData.adaWaktu === 'ada' }">
                  <input type="radio" name="ada-waktu" value="ada" v-model="formData.adaWaktu" required />
                  <span>Ada</span>
                </label>
                <label class="fa-radio-card" :class="{ 'is-checked': formData.adaWaktu === 'tidak' }">
                  <input type="radio" name="ada-waktu" value="tidak" v-model="formData.adaWaktu" />
                  <span>Tidak</span>
                </label>
              </div>
            </div>

            <div class="fa-question">
              <label for="alasan-adopsi" class="fa-q-label">Alasan untuk mengadopsi kucing ini?</label>
              <textarea
                id="alasan-adopsi"
                v-model="formData.alasan"
                rows="4"
                maxlength="1000"
                placeholder="Ceritakan lingkungan rumah dan komitmenmu merawat kucing..."
                required
              ></textarea>
            </div>

            <button type="submit" class="fa-submit-btn" :disabled="isSaving">
              <i v-if="isSaving" class="fa-solid fa-spinner fa-spin"></i>
              {{ isSaving ? 'Mengirim Pengajuan...' : 'Ajukan Adopsi' }}
            </button>
          </form>
        </div>

        <div v-else-if="currentStep === 'verifikasi'" class="fa-step-body">
          <h3>Pengajuan Sedang Ditinjau Shelter</h3>
          <ul class="fa-timeline">
            <li
              v-for="(stage, i) in STAGES"
              :key="stage"
              :class="{ 'is-done': i < stageIndex, 'is-active': i === stageIndex }"
            >
              <span class="fa-tl-dot"></span>
              <span>{{ stage }}</span>
            </li>
          </ul>
          <p class="fa-sub">Status akan diperbarui otomatis setelah shelter memproses pengajuanmu.</p>
        </div>

        <div v-else class="fa-step-body" style="text-align:center;">
          <span class="am-pill am-pill--success" style="margin-bottom:12px;">
            <i class="fa-solid fa-circle-check"></i> Adopsi Disetujui
          </span>
          <h3>Selamat! Pengajuan Adopsimu Disetujui</h3>
          <p class="fa-sub">Silakan hubungi shelter melalui tombol Chat untuk menjadwalkan penjemputan sahabat barumu.</p>
          <img :src="fallbackCat" alt="Kucing lucu" style="width:160px;margin:16px auto;" />
        </div>
      </section>
    </div>
  </main>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useChat } from '../composables/useChat'
import { useAuthStore } from '@/stores/auth'
import { getCat } from '@/services/kucingService'
import { submitApplication, getMyApplication } from '@/services/adopsiService'
import { getInitials } from '@/services/storageService'
import fallbackCat from '@/assets/images/kucing.svg'

const STAGES = ['Menerima Formulir Adopsi', 'Meninjau Formulir Adopsi', 'Menyetujui Formulir Adopsi', 'Adopsi Disetujui']

const route = useRoute()
const auth = useAuthStore()
const { startConversationWith } = useChat()
const currentStep = ref('informasi')
const currentCat = ref(null)
const status = ref('')
const loading = ref(true)
const error = ref('')
const isSaving = ref(false)
const shelterImgBroken = ref(false)
const formData = ref({ pernahRawat: null, cukupUang: null, adaWaktu: null, alasan: '' })

const stageIndex = computed(() => STAGES.indexOf(status.value))

const ageLabel = computed(() => {
  const num = currentCat.value?.ageNum
  if (num === 0) return '< 1 tahun'
  if (typeof num === 'number' && !Number.isNaN(num)) return `${num} tahun`
  return currentCat.value?.age || '-'
})

function onImgErr(e) {
  e.target.src = fallbackCat
}

function showStatus(value) {
  status.value = value
  currentStep.value = value === 'Adopsi Disetujui' ? 'adopsi' : 'verifikasi'
}

onMounted(async () => {
  try {
    const id = Number(route.params.id)
    if (!Number.isInteger(id)) return
    const cat = await getCat(id)
    if (!cat) return
    currentCat.value = {
      ...cat,
      tags: { gender: cat.gender, genderIcon: cat.genderIcon, breed: cat.breed, health: cat.health },
    }
    const application = await getMyApplication(auth.user.id, id)
    if (application) showStatus(application.status)
  } catch (err) {
    error.value = 'Gagal memuat data: ' + err.message
  } finally {
    loading.value = false
  }
})

async function submitForm() {
  const f = formData.value
  if (!f.pernahRawat || !f.cukupUang || !f.adaWaktu || !f.alasan.trim()) {
    alert('Harap isi semua pertanyaan sebelum mengajukan.')
    return
  }
  if (isSaving.value) return
  isSaving.value = true
  try {
    await submitApplication(currentCat.value.id, f)
    showStatus(STAGES[0])
  } catch (err) {
    alert('Gagal mengajukan adopsi: ' + err.message)
  } finally {
    isSaving.value = false
  }
}

async function openChat() {
  if (!auth.user || !currentCat.value?.shelter?.id) return
  await startConversationWith({
    auth,
    idAdopter: auth.user.id,
    idShelter: currentCat.value.shelter.id,
    idAdopsi: currentCat.value.id,
  })
}
</script>

<style scoped>
.fa-grid {
  display: grid;
  grid-template-columns: minmax(300px, 0.9fr) minmax(0, 1.25fr);
  gap: 24px;
  align-items: start;
}

.fa-cat-card {
  position: sticky;
  top: 88px;
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-xl);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
}

.fa-cat-media {
  aspect-ratio: 4 / 3;
  background: var(--bg-surface-alt);
  overflow: hidden;
}

.fa-cat-media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 22%;
}

.fa-cat-body {
  padding: 22px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.fa-cat-eyebrow {
  font-size: 11px;
  font-weight: 800;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--accent-primary);
}

.fa-cat-body h2 {
  font-size: 24px;
  font-weight: 800;
}

.fa-spec-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}

.fa-spec-item {
  padding: 10px 12px;
  border-radius: var(--radius-md);
  background: var(--bg-main);
  border: 1px solid var(--border-subtle);
}

.fa-spec-item span {
  display: block;
  font-size: 11px;
  font-weight: 700;
  color: var(--ink-muted);
  text-transform: uppercase;
  margin-bottom: 2px;
}

.fa-spec-item strong {
  font-size: 13.5px;
  color: var(--ink-primary);
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.fa-spec-item i {
  color: var(--accent-primary);
}

.fa-health-text {
  color: var(--status-success-text) !important;
}

.fa-health-text i {
  color: var(--status-success-text) !important;
}

.fa-shelter-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: var(--radius-md);
  background: var(--accent-secondary-soft);
  border: 1px solid var(--accent-secondary-border);
}

.fa-shelter-avatar,
.fa-shelter-initials {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
}

.fa-shelter-initials {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--accent-secondary);
  color: #fff;
  font-size: 13px;
  font-weight: 800;
}

.fa-shelter-card strong {
  display: block;
  font-size: 14px;
  color: var(--ink-primary);
}

.fa-shelter-card span {
  font-size: 12px;
  color: var(--ink-secondary);
}

.fa-desc-box h4 {
  font-size: 13px;
  font-weight: 700;
  color: var(--ink-primary);
  margin-bottom: 6px;
}

.fa-desc-box p {
  font-size: 14px;
  color: var(--ink-secondary);
  line-height: 1.6;
  white-space: pre-line;
}

.fa-chat-btn {
  width: 100%;
  padding: 11px 16px;
  border-radius: var(--radius-md);
  border: 1.5px solid var(--accent-secondary);
  background: transparent;
  color: var(--accent-secondary);
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.fa-chat-btn:hover {
  background: var(--accent-secondary);
  color: #fff;
}

/* Right Form Card */
.fa-form-card {
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-xl);
  padding: 26px 28px;
  box-shadow: var(--shadow-xs);
}

.fa-stepper {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  margin-bottom: 24px;
  padding-bottom: 18px;
  border-bottom: 1px solid var(--border-subtle);
}

.fa-step {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--ink-muted);
}

.fa-step span {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: var(--bg-surface-alt);
  border: 1px solid var(--border-strong);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 800;
}

.fa-step.is-active {
  color: var(--ink-primary);
  font-weight: 700;
}

.fa-step.is-active span {
  background: var(--accent-primary);
  border-color: var(--accent-primary);
  color: #fff;
}

.fa-step.is-done {
  color: var(--accent-secondary);
}

.fa-step.is-done span {
  background: var(--accent-secondary);
  border-color: var(--accent-secondary);
  color: #fff;
}

.fa-step-body h3 {
  font-size: 20px;
  font-weight: 800;
  margin-bottom: 6px;
}

.fa-sub {
  font-size: 14px;
  color: var(--ink-secondary);
  margin-bottom: 20px;
}

.fa-form {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.fa-q-label {
  display: block;
  font-size: 14px;
  font-weight: 700;
  color: var(--ink-primary);
  margin-bottom: 10px;
}

.fa-radio-row {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}

.fa-radio-card {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  border-radius: var(--radius-md);
  border: 1.5px solid var(--border-subtle);
  background: var(--bg-main);
  color: var(--ink-primary);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.fa-radio-card input {
  accent-color: var(--accent-primary);
}

.fa-radio-card.is-checked {
  border-color: var(--accent-primary);
  background: var(--accent-primary-soft);
}

.fa-question textarea {
  width: 100%;
  padding: 12px 14px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface-alt);
  color: var(--ink-primary);
  font-size: 14px;
  resize: vertical;
}

.fa-submit-btn {
  width: 100%;
  padding: 13px 20px;
  border-radius: var(--radius-md);
  border: none;
  background: var(--accent-primary);
  color: #fff;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
}

.fa-submit-btn:hover:not(:disabled) {
  background: var(--accent-primary-hover);
}

.fa-submit-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.fa-timeline {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin: 18px 0 20px;
}

.fa-timeline li {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 14px;
  color: var(--ink-muted);
}

.fa-tl-dot {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--border-strong);
  flex-shrink: 0;
}

.fa-timeline li.is-done {
  color: var(--accent-secondary);
  font-weight: 600;
}

.fa-timeline li.is-done .fa-tl-dot {
  background: var(--accent-secondary);
}

.fa-timeline li.is-active {
  color: var(--ink-primary);
  font-weight: 700;
}

.fa-timeline li.is-active .fa-tl-dot {
  background: var(--accent-primary);
  box-shadow: 0 0 0 4px var(--accent-primary-soft);
}

.fa-empty {
  text-align: center;
  padding: 48px 24px;
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-xl);
}

@media (max-width: 900px) {
  .fa-grid {
    grid-template-columns: 1fr;
  }

  .fa-cat-card {
    position: static;
  }
}
</style>
