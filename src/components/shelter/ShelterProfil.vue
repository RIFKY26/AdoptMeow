<template>
  <main>
    <div class="main-header">
      <h1>Profil Shelter</h1>
      <span class="breadcrumb">SHELTER / PROFIL</span>
    </div>

    <p v-if="loading" class="state-msg"><i class="fa-solid fa-spinner fa-spin"></i> Memuat profil shelter...</p>
    <p v-if="error" class="state-msg error">{{ error }}</p>

    <template v-if="!loading && shelter">
      <!-- Identitas Utama Shelter (tanpa poin/peringkat adopter) -->
      <section class="sh-profile-hero">
        <div class="sh-avatar-box">
          <img v-if="avatarSrc" :src="avatarSrc" :alt="shelter.nama_shelter" @error="avatarError = true" />
          <span v-else class="am-avatar-initials">{{ initials(shelter.nama_shelter) }}</span>
          <input ref="fileInput" type="file" accept="image/*" hidden @change="onAvatarSelected" />
          <button type="button" class="sh-avatar-upload" title="Ganti foto shelter" @click="fileInput?.click()">
            <i class="fa-solid fa-camera"></i>
          </button>
        </div>

        <div style="flex: 1; min-width: 220px;">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:4px;">
            <h2 style="font-size:24px;font-weight:800;">{{ shelter.nama_shelter }}</h2>
            <span class="am-pill am-pill--success">
              <i class="fa-solid fa-circle-check"></i> Terverifikasi
            </span>
          </div>
          <p style="font-size:13.5px;color:var(--ink-secondary);">{{ auth.user?.email }}</p>
          <p style="font-size:14px;color:var(--ink-secondary);margin-top:6px;">
            {{ shelter.bio || 'Belum ada deskripsi shelter.' }}
          </p>
        </div>

        <button type="button" class="sh-btn sh-btn--primary" @click="editing = !editing">
          <i :class="editing ? 'fa-solid fa-xmark' : 'fa-solid fa-pen'"></i>
          {{ editing ? 'Batal' : 'Edit Profil Shelter' }}
        </button>
      </section>

      <!-- Form Edit -->
      <section v-if="editing" class="sh-panel" style="margin-bottom:20px;">
        <h3 style="margin-bottom:16px;">Edit Informasi Shelter</h3>
        <form @submit.prevent="saveProfile" class="sh-form-grid">
          <label class="sh-field">
            <span>Nama Shelter</span>
            <input v-model="form.nama_shelter" required maxlength="100" />
          </label>
          <label class="sh-field">
            <span>No. Telepon</span>
            <input v-model="form.phone" maxlength="20" placeholder="08xxxxxxxxxx" />
          </label>
          <label class="sh-field sh-field--full">
            <span>Lokasi</span>
            <input v-model="form.lokasi" placeholder="Contoh: Bandung, Jawa Barat" />
          </label>
          <label class="sh-field sh-field--full">
            <span>Deskripsi / Bio Shelter</span>
            <textarea v-model="form.bio" rows="3" placeholder="Ceritakan misi dan kegiatan shelter Anda..."></textarea>
          </label>
          <div class="sh-field--full" style="display:flex;justify-content:flex-end;gap:10px;">
            <button type="button" class="sh-btn sh-btn--outline" @click="editing = false">Batal</button>
            <button type="submit" class="sh-btn sh-btn--primary" :disabled="saving">
              {{ saving ? 'Menyimpan...' : 'Simpan Perubahan' }}
            </button>
          </div>
        </form>
      </section>

      <!-- Statistik Operasional -->
      <section class="sh-kpi-grid" style="grid-template-columns: repeat(3, 1fr);">
        <article class="sh-kpi-card">
          <span class="sh-kpi-icon sh-kpi-icon--sage"><i class="fa-solid fa-paw"></i></span>
          <span class="sh-kpi-label">Kucing Dipublikasikan</span>
          <strong class="sh-kpi-value tabular-nums">{{ cats.length }}</strong>
        </article>
        <article class="sh-kpi-card">
          <span class="sh-kpi-icon sh-kpi-icon--honey"><i class="fa-solid fa-house-chimney-window"></i></span>
          <span class="sh-kpi-label">Berhasil Diadopsi</span>
          <strong class="sh-kpi-value tabular-nums">{{ adoptedCount }}</strong>
        </article>
        <article class="sh-kpi-card">
          <span class="sh-kpi-icon sh-kpi-icon--terra"><i class="fa-solid fa-hand-holding-heart"></i></span>
          <span class="sh-kpi-label">Campaign Donasi</span>
          <strong class="sh-kpi-value tabular-nums">{{ campaigns.length }}</strong>
        </article>
      </section>

      <!-- Tab Daftar Singkat -->
      <div class="sh-toolbar">
        <div class="sh-tabs">
          <button type="button" class="sh-tab" :class="{ 'is-active': tab === 'kucing' }" @click="tab = 'kucing'">
            Kucing Dipublikasikan ({{ cats.length }})
          </button>
          <button type="button" class="sh-tab" :class="{ 'is-active': tab === 'donasi' }" @click="tab = 'donasi'">
            Campaign Aktif ({{ campaigns.length }})
          </button>
        </div>
      </div>

      <section v-if="tab === 'kucing'" class="sh-panel">
        <div v-if="cats.length === 0" class="sh-empty">
          <i class="fa-solid fa-paw"></i>
          Belum ada kucing yang dipublikasikan.
        </div>
        <div v-else class="sh-list">
          <div v-for="cat in cats" :key="cat.id_adopsi" class="sh-list-item">
            <div>
              <strong>{{ cat.headline }}</strong>
              <small>{{ cat.breedLabel }} &bull; {{ cat.genderLabel }} &bull; {{ cat.usia }} thn</small>
            </div>
            <span class="am-pill" :class="cat.status_adopsi === 'Sudah Diadopsi' ? 'am-pill--success' : 'am-pill--info'">
              {{ cat.status_adopsi }}
            </span>
          </div>
        </div>
      </section>

      <section v-else class="sh-panel">
        <div v-if="campaigns.length === 0" class="sh-empty">
          <i class="fa-solid fa-hand-holding-heart"></i>
          Belum ada campaign donasi aktif.
        </div>
        <div v-else class="sh-list">
          <div v-for="camp in campaigns" :key="camp.id_donasi" class="sh-list-item">
            <div>
              <strong>{{ camp.headline }}</strong>
              <small class="tabular-nums">{{ formatRupiah(camp.terkumpul) }} / {{ formatRupiah(camp.target_donasi) }}</small>
            </div>
            <span class="am-pill am-pill--warning tabular-nums">{{ Math.round(camp.progress) }}%</span>
          </div>
        </div>
      </section>
    </template>
  </main>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { getMyShelter, updateMyShelter, getShelterCats, getShelterCampaigns } from '@/services/shelterService'
import { uploadImage } from '@/services/storageService'
import { formatRupiah } from '@/services/donasiService'

const auth = useAuthStore()
const shelter = ref(null)
const cats = ref([])
const campaigns = ref([])
const loading = ref(true)
const error = ref('')
const editing = ref(false)
const saving = ref(false)
const tab = ref('kucing')
const avatarError = ref(false)
const fileInput = ref(null)
const form = ref({ nama_shelter: '', phone: '', lokasi: '', bio: '' })

const adoptedCount = computed(() => cats.value.filter((c) => c.status_adopsi === 'Sudah Diadopsi').length)
const avatarSrc = computed(() => {
  if (avatarError.value || !shelter.value?.foto) return null
  return /^https?:\/\//.test(shelter.value.foto) ? shelter.value.foto : null
})

function initials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase()
  return (name || 'SH').slice(0, 2).toUpperCase()
}

async function load() {
  try {
    const s = await getMyShelter(auth.user.id)
    shelter.value = s
    if (s) {
      form.value = {
        nama_shelter: s.nama_shelter || '',
        phone: s.phone || '',
        lokasi: s.lokasi || '',
        bio: s.bio || '',
      }
      ;[cats.value, campaigns.value] = await Promise.all([
        getShelterCats(s.id_shelter),
        getShelterCampaigns(s.id_shelter),
      ])
    }
  } catch (err) {
    error.value = 'Gagal memuat profil shelter: ' + err.message
  } finally {
    loading.value = false
  }
}

onMounted(load)

async function onAvatarSelected(e) {
  const file = e.target.files?.[0]
  if (!file) return
  try {
    const url = await uploadImage(file, 'profil')
    await updateMyShelter(auth.user.id, { ...form.value, foto: url })
    avatarError.value = false
    await load()
    await auth.refreshProfile()
  } catch (err) {
    alert('Gagal mengunggah foto: ' + err.message)
  }
}

async function saveProfile() {
  saving.value = true
  try {
    await updateMyShelter(auth.user.id, form.value)
    editing.value = false
    await load()
    await auth.refreshProfile()
    alert('Profil shelter berhasil diperbarui!')
  } catch (err) {
    alert('Gagal menyimpan profil: ' + err.message)
  } finally {
    saving.value = false
  }
}
</script>
