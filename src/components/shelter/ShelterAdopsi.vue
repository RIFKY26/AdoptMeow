<template>
  <main>
    <div class="main-header">
      <h1>Kelola Adopsi</h1>
      <span class="breadcrumb">SHELTER / KELOLA ADOPSI</span>
    </div>

    <p v-if="loading" class="state-msg"><i class="fa-solid fa-spinner fa-spin"></i> Memuat data adopsi...</p>
    <p v-if="error" class="state-msg error">{{ error }}</p>

    <template v-if="!loading">
      <div class="sh-toolbar">
        <div class="sh-tabs">
          <button type="button" class="sh-tab" :class="{ 'is-active': tab === 'cats' }" @click="tab = 'cats'">
            Daftar Kucing Saya ({{ cats.length }})
          </button>
          <button type="button" class="sh-tab" :class="{ 'is-active': tab === 'apps' }" @click="tab = 'apps'">
            Pengajuan Masuk ({{ apps.length }})
          </button>
        </div>

        <button v-if="tab === 'cats'" type="button" class="sh-btn sh-btn--primary" @click="openCatModal()">
          <i class="fa-solid fa-plus"></i> Tambah Kucing
        </button>
      </div>

      <!-- TAB 1: Daftar Kucing Saya -->
      <section v-if="tab === 'cats'">
        <div v-if="cats.length === 0" class="sh-empty">
          <i class="fa-solid fa-paw"></i>
          Belum ada kucing di katalog adopsi shelter Anda. Klik <strong>Tambah Kucing</strong> untuk mulai mempublikasikan.
        </div>

        <div v-else class="sh-grid">
          <article v-for="cat in cats" :key="cat.id_adopsi" class="sh-card">
            <div class="sh-card__media">
              <img :src="cat.image || fallbackCat" :alt="cat.headline" @error="onImgErr" />
            </div>
            <div class="sh-card__body">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                <h3 class="sh-card__title">{{ cat.headline }}</h3>
                <span class="am-pill" :class="cat.status_adopsi === 'Sudah Diadopsi' ? 'am-pill--success' : 'am-pill--info'">
                  {{ cat.status_adopsi === 'Sudah Diadopsi' ? 'Diadopsi' : 'Tersedia' }}
                </span>
              </div>
              <p class="sh-card__meta">
                {{ cat.breedLabel }} &bull; {{ cat.genderLabel }} &bull; {{ cat.usia }} thn &bull; {{ cat.conditionLabel }}
              </p>
              <p class="sh-card__meta" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">
                {{ cat.informasi }}
              </p>
              <div class="sh-card__actions">
                <button type="button" class="sh-btn sh-btn--outline sh-btn--sm" @click="openCatModal(cat)">
                  <i class="fa-solid fa-pen"></i> Edit
                </button>
                <button type="button" class="sh-btn sh-btn--sage sh-btn--sm" @click="toggleCatStatus(cat)">
                  {{ cat.status_adopsi === 'Sudah Diadopsi' ? 'Set Tersedia' : 'Tandai Diadopsi' }}
                </button>
                <button type="button" class="sh-btn sh-btn--danger sh-btn--sm" @click="removeCat(cat)">
                  <i class="fa-solid fa-trash"></i>
                </button>
              </div>
            </div>
          </article>
        </div>
      </section>

      <!-- TAB 2: Pengajuan Adopsi Masuk -->
      <section v-else>
        <div v-if="apps.length === 0" class="sh-empty">
          <i class="fa-regular fa-folder-open"></i>
          Belum ada pengajuan adopsi masuk untuk kucing milik shelter Anda.
        </div>

        <div v-else class="sh-table-wrap">
          <table class="sh-table">
            <thead>
              <tr>
                <th>Kucing</th>
                <th>Pemohon</th>
                <th>Alasan &amp; Kesiapan</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="app in apps" :key="app.id_pengajuan">
                <td><strong>{{ app.adopsi?.headline || '-' }}</strong></td>
                <td>
                  <strong>{{ app.adopter?.nama || app.adopter?.username || 'Adopter' }}</strong><br />
                  <small style="color:var(--ink-muted);">{{ app.adopter?.phone || '-' }}</small>
                </td>
                <td style="max-width:280px;">
                  <div style="font-size:12px;color:var(--ink-secondary);margin-bottom:4px;">
                    Pengalaman: {{ app.merawat }} &bull; Dana: {{ app.penghasilan }} &bull; Waktu: {{ app.waktu_luang }}
                  </div>
                  {{ app.alasan }}
                </td>
                <td>
                  <span class="am-pill" :class="appTone(app.status)">{{ app.status }}</span>
                </td>
                <td>
                  <div style="display:flex;flex-wrap:wrap;gap:6px;">
                    <button
                      v-if="app.status !== 'Adopsi Disetujui'"
                      type="button"
                      class="sh-btn sh-btn--sage sh-btn--sm"
                      @click="changeAppStatus(app, 'Adopsi Disetujui')"
                    >
                      Setujui
                    </button>
                    <button
                      v-if="app.status !== 'Adopsi Disetujui' && app.status !== 'Ditolak'"
                      type="button"
                      class="sh-btn sh-btn--danger sh-btn--sm"
                      @click="changeAppStatus(app, 'Ditolak')"
                    >
                      Tolak
                    </button>
                    <button
                      type="button"
                      class="sh-btn sh-btn--outline sh-btn--sm"
                      @click="chatApplicant(app)"
                    >
                      <i class="fa-solid fa-comments"></i> Chat
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </template>
  </main>

  <!-- Modal Tambah/Edit Kucing -->
  <div v-if="showModal" class="modal-overlay" @click.self="showModal = false">
    <div class="modal-content" style="max-width:600px;">
      <div class="modal-header">
        <h3>{{ form.id_adopsi ? 'Edit Kucing Adopsi' : 'Tambah Kucing Adopsi' }}</h3>
        <button type="button" class="modal-close" @click="showModal = false">&times;</button>
      </div>
      <form @submit.prevent="saveCat" class="modal-body">
        <div class="sh-form-grid">
          <label class="sh-field">
            <span>Nama Kucing</span>
            <input v-model="form.headline" required placeholder="Contoh: Mochi" />
          </label>
          <label class="sh-field">
            <span>Lokasi</span>
            <input v-model="form.lokasi" required placeholder="Contoh: Bandung" />
          </label>
          <label class="sh-field">
            <span>Ras / Jenis Kucing</span>
            <select v-model="form.jenis_kucing" required>
              <option v-for="o in options.breeds" :key="o.id" :value="o.id">{{ o.label }}</option>
            </select>
          </label>
          <label class="sh-field">
            <span>Jenis Kelamin</span>
            <select v-model="form.jenis_kelamin" required>
              <option v-for="o in options.genders" :key="o.id" :value="o.id">{{ o.label }}</option>
            </select>
          </label>
          <label class="sh-field">
            <span>Kondisi</span>
            <select v-model="form.kondisi_kucing" required>
              <option v-for="o in options.conditions" :key="o.id" :value="o.id">{{ o.label }}</option>
            </select>
          </label>
          <label class="sh-field">
            <span>Usia (tahun)</span>
            <input v-model.number="form.usia" type="number" min="0" max="40" required />
          </label>
          <label class="sh-field sh-field--full">
            <span>Foto Kucing (JPG/PNG/WEBP, maks 5MB)</span>
            <input type="file" accept="image/*" @change="onFileChange" />
          </label>
          <label class="sh-field sh-field--full">
            <span>Informasi / Deskripsi</span>
            <textarea v-model="form.informasi" rows="3" required placeholder="Ceritakan karakter dan kondisi kesehatan kucing..."></textarea>
          </label>
        </div>
        <div class="form-actions" style="margin-top:16px;display:flex;justify-content:flex-end;gap:10px;">
          <button type="button" class="sh-btn sh-btn--outline" @click="showModal = false">Batal</button>
          <button type="submit" class="sh-btn sh-btn--primary" :disabled="saving">
            {{ saving ? 'Menyimpan...' : 'Simpan' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useChat } from '@/composables/useChat'
import { getOptions } from '@/services/kucingService'
import { uploadImage } from '@/services/storageService'
import {
  getShelterCats,
  createShelterCat,
  updateShelterCat,
  deleteShelterCat,
  getShelterApplications,
  updateApplicationStatus,
} from '@/services/shelterService'
import fallbackCat from '@/assets/images/kucing.svg'

const auth = useAuthStore()
const { startConversationWith } = useChat()

const tab = ref('cats')
const cats = ref([])
const apps = ref([])
const options = ref({ breeds: [], genders: [], conditions: [] })
const loading = ref(true)
const error = ref('')
const showModal = ref(false)
const saving = ref(false)
const selectedFile = ref(null)
const form = ref(emptyForm())

function emptyForm() {
  return {
    id_adopsi: null,
    headline: '',
    lokasi: '',
    informasi: '',
    jenis_kucing: options.value.breeds[0]?.id ?? 1,
    jenis_kelamin: options.value.genders[0]?.id ?? 1,
    kondisi_kucing: options.value.conditions[0]?.id ?? 1,
    usia: 1,
    foto_adopsi: '',
  }
}

function onImgErr(e) {
  e.target.src = fallbackCat
}

function appTone(status = '') {
  if (status === 'Adopsi Disetujui') return 'am-pill--success'
  if (status === 'Ditolak') return 'am-pill--danger'
  return 'am-pill--warning'
}

async function load() {
  const shelterId = auth.shelterInfo?.id_shelter
  if (!shelterId) return (loading.value = false)
  try {
    ;[cats.value, apps.value, options.value] = await Promise.all([
      getShelterCats(shelterId),
      getShelterApplications(shelterId),
      getOptions(),
    ])
  } catch (err) {
    error.value = 'Gagal memuat data adopsi shelter: ' + err.message
  } finally {
    loading.value = false
  }
}

onMounted(load)

function openCatModal(cat = null) {
  selectedFile.value = null
  if (cat) {
    form.value = {
      id_adopsi: cat.id_adopsi,
      headline: cat.headline,
      lokasi: cat.lokasi,
      informasi: cat.informasi,
      jenis_kucing: cat.jenis_kucing,
      jenis_kelamin: cat.jenis_kelamin,
      kondisi_kucing: cat.kondisi_kucing,
      usia: cat.usia,
      foto_adopsi: cat.foto_adopsi,
    }
  } else {
    form.value = emptyForm()
  }
  showModal.value = true
}

function onFileChange(e) {
  selectedFile.value = e.target.files?.[0] || null
}

async function saveCat() {
  const shelterId = auth.shelterInfo?.id_shelter
  if (!shelterId) return
  saving.value = true
  try {
    let foto = form.value.foto_adopsi || '/image/adopsi/kucing 1.png'
    if (selectedFile.value) {
      foto = await uploadImage(selectedFile.value, 'adopsi')
    }
    const payload = {
      id_shelter: shelterId,
      headline: form.value.headline.trim(),
      lokasi: form.value.lokasi.trim(),
      informasi: form.value.informasi.trim(),
      jenis_kucing: form.value.jenis_kucing,
      jenis_kelamin: form.value.jenis_kelamin,
      kondisi_kucing: form.value.kondisi_kucing,
      usia: form.value.usia,
      foto_adopsi: foto,
    }
    if (form.value.id_adopsi) {
      await updateShelterCat(form.value.id_adopsi, payload)
    } else {
      await createShelterCat(payload)
    }
    showModal.value = false
    await load()
  } catch (err) {
    alert('Gagal menyimpan kucing: ' + err.message)
  } finally {
    saving.value = false
  }
}

async function toggleCatStatus(cat) {
  const nextStatus = cat.status_adopsi === 'Sudah Diadopsi' ? 'Belum Diadopsi' : 'Sudah Diadopsi'
  try {
    await updateShelterCat(cat.id_adopsi, { status_adopsi: nextStatus })
    await load()
  } catch (err) {
    alert('Gagal mengubah status: ' + err.message)
  }
}

async function removeCat(cat) {
  if (!confirm(`Hapus "${cat.headline}" dari daftar adopsi?`)) return
  try {
    await deleteShelterCat(cat.id_adopsi)
    await load()
  } catch (err) {
    alert('Gagal menghapus: ' + err.message)
  }
}

async function changeAppStatus(app, status) {
  try {
    await updateApplicationStatus(app.id_pengajuan, status)
    await load()
  } catch (err) {
    alert(
      'Gagal memperbarui status pengajuan: ' +
        err.message +
        (status === 'Ditolak'
          ? '\n\nPastikan constraint status di Supabase sudah mendukung nilai "Ditolak" (lihat catatan opsional di supabase/chat-migration.sql).'
          : ''),
    )
  }
}

async function chatApplicant(app) {
  await startConversationWith({
    auth,
    idAdopter: app.id_adopter,
    idShelter: auth.shelterInfo?.id_shelter,
    idAdopsi: app.id_adopsi,
  })
}
</script>
