<template>
  <ShelterLapor v-if="auth.isVerifiedShelter" />
  <main v-else class="lapor-page">
    <div class="main-header">
      <h1>Lapor</h1>
      <span class="breadcrumb">LAPOR / DAFTAR LAPORAN</span>
    </div>

    <p v-if="loading" class="state-msg"><i class="fa-solid fa-spinner fa-spin"></i> Memuat laporan...</p>
    <p v-if="error" class="state-msg error">{{ error }}</p>

    <template v-if="!loading && !error">
      <!-- Bar tab + CTA -->
      <div class="lp-toolbar">
        <div class="lp-tabs" role="tablist" aria-label="Filter laporan">
          <button
            type="button"
            role="tab"
            :aria-selected="activeTab === 'mine'"
            class="lp-tab"
            :class="{ 'is-active': activeTab === 'mine' }"
            @click="activeTab = 'mine'"
          >
            Laporan Saya
            <span class="lp-tab-count tabular-nums">{{ myReports.length }}</span>
          </button>
          <button
            type="button"
            role="tab"
            :aria-selected="activeTab === 'all'"
            class="lp-tab"
            :class="{ 'is-active': activeTab === 'all' }"
            @click="activeTab = 'all'"
          >
            Semua Laporan
            <span class="lp-tab-count tabular-nums">{{ laporanList.length }}</span>
          </button>
        </div>

        <router-link to="/form-lapor" class="rw-btn rw-btn--primary">
          <i class="fa-solid fa-plus"></i> Laporkan Kucing
        </router-link>
      </div>

      <!-- Empty state -->
      <section v-if="displayedReports.length === 0" class="lp-empty">
        <span class="lp-empty-icon"><i class="fa-solid fa-flag"></i></span>
        <h2>{{ activeTab === 'mine' ? 'Kamu belum membuat laporan' : 'Belum ada laporan di komunitas' }}</h2>
        <p>
          {{
            activeTab === 'mine'
              ? 'Temukan kucing terlantar atau terluka di sekitarmu? Kirim laporan dengan foto dan lokasi agar shelter bisa membantu.'
              : 'Laporan dari komunitas akan tampil di sini.'
          }}
        </p>
        <router-link to="/form-lapor" class="rw-btn rw-btn--primary">
          <i class="fa-solid fa-plus"></i> Laporkan Kucing
        </router-link>
      </section>

      <!-- Equal-height grid -->
      <section v-else class="lp-grid">
        <article v-for="lapor in displayedReports" :key="lapor.id" class="lp-card">
          <div class="lp-card-media">
            <img
              :src="lapor.image || fallbackCat"
              :alt="'Laporan ' + lapor.headline"
              @error="onImgError"
            />
            <span v-if="!lapor.isOwner" class="lp-community-tag">Komunitas</span>
          </div>

          <div class="lp-card-body">
            <div class="lp-card-meta">
              <span>{{ lapor.date }}</span>
              <span class="am-pill" :class="conditionTone(lapor.kondisi)">
                Kondisi: {{ lapor.kondisi }}
              </span>
            </div>

            <h2 class="lp-card-title">{{ lapor.headline }}</h2>

            <div class="lp-chips">
              <span>
                <i :class="lapor.gender === 'Betina' ? 'fa-solid fa-venus' : 'fa-solid fa-mars'"></i>
                {{ lapor.gender }}
              </span>
              <span><i class="fa-solid fa-paw"></i> {{ lapor.ras }}</span>
            </div>

            <p class="lp-card-desc">{{ lapor.deskripsi }}</p>

            <!-- Footer locked to bottom -->
            <div class="lp-card-footer">
              <span class="am-pill" :class="statusTone(lapor.status)">
                <i :class="statusIcon(lapor.status)"></i>
                {{ lapor.status }}
              </span>
              <button type="button" class="lp-detail-btn" @click="openModal(lapor)">
                Lihat Detail
              </button>
            </div>
          </div>
        </article>
      </section>
    </template>
  </main>

  <!-- MODAL DETAIL / EDIT -->
  <div v-if="isModalOpen" class="modal-overlay" @click.self="closeModal">
    <div class="modal-content">
      <div class="modal-header">
        <h3>{{ isEditing ? 'Edit Laporan' : 'Detail Laporan' }}</h3>
        <button type="button" class="modal-close" @click="closeModal">&times;</button>
      </div>

      <div class="modal-body">
        <div v-if="!isEditing">
          <div class="lp-modal-grid">
            <img :src="laporan.image || fallbackCat" alt="Foto Kucing" class="lp-modal-img" @error="onImgError" />
            <div class="lp-modal-info">
              <div class="lp-info-row">
                <label>Kondisi Kucing</label>
                <span class="am-pill" :class="conditionTone(laporan.kondisi)">{{ laporan.kondisi }}</span>
              </div>
              <div class="lp-info-row">
                <label>Status Penanganan</label>
                <span class="am-pill" :class="statusTone(laporan.status)">{{ laporan.status }}</span>
              </div>
              <div class="lp-info-row">
                <label>Jenis Kelamin</label>
                <strong>{{ laporan.gender }}</strong>
              </div>
              <div class="lp-info-row">
                <label>Ras Kucing</label>
                <strong>{{ laporan.ras }}</strong>
              </div>
            </div>
          </div>

          <div class="lp-modal-section">
            <h4>Deskripsi</h4>
            <p>{{ laporan.deskripsi }}</p>
          </div>

          <div v-if="laporan.status === 'Diselamatkan' && laporan.shelter" class="lp-modal-section">
            <h4>Ditangani Oleh</h4>
            <div class="lp-shelter-box">
              <i class="fa-solid fa-house-chimney"></i>
              <span>{{ laporan.shelter }}</span>
            </div>
          </div>
        </div>

        <form v-else @submit.prevent="saveEdit" class="lp-edit-form">
          <div class="form-group">
            <label>Kondisi</label>
            <select v-model="laporan.kondisiId">
              <option v-for="o in options.conditions" :key="o.id" :value="o.id">{{ o.label }}</option>
            </select>
          </div>
          <div class="form-group">
            <label>Jenis Kelamin</label>
            <select v-model="laporan.genderId">
              <option v-for="o in options.genders" :key="o.id" :value="o.id">{{ o.label }}</option>
            </select>
          </div>
          <div class="form-group">
            <label>Ras Kucing</label>
            <select v-model="laporan.rasId">
              <option v-for="o in options.breeds" :key="o.id" :value="o.id">{{ o.label }}</option>
            </select>
          </div>
          <div class="form-group">
            <label>Deskripsi</label>
            <textarea v-model="laporan.deskripsi" rows="3"></textarea>
          </div>
          <div class="form-actions">
            <button type="button" class="rw-btn rw-btn--outline" @click="toggleEditMode">Batal</button>
            <button type="submit" class="rw-btn rw-btn--primary">Simpan</button>
          </div>
        </form>
      </div>

      <div v-if="!isEditing && laporan.isOwner" class="modal-footer">
        <button type="button" class="rw-btn rw-btn--outline lp-danger-btn" @click="deleteReport">Hapus</button>
        <button type="button" class="rw-btn rw-btn--primary" @click="toggleEditMode">Ubah</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import ShelterLapor from '@/components/shelter/ShelterLapor.vue'
import { getReports, updateReport, deleteReport as removeReport } from '@/services/laporService'
import { getOptions } from '@/services/kucingService'
import fallbackCat from '@/assets/images/kucing.svg'

const auth = useAuthStore()
const laporanList = ref([])
const options = ref({ breeds: [], genders: [], conditions: [] })
const loading = ref(true)
const error = ref('')
const activeTab = ref('all')
const isModalOpen = ref(false)
const isEditing = ref(false)
const laporan = ref({})

const myReports = computed(() => laporanList.value.filter((l) => l.isOwner))
const displayedReports = computed(() => (activeTab.value === 'mine' ? myReports.value : laporanList.value))

function conditionTone(kondisi = '') {
  const k = kondisi.toLowerCase()
  if (k.includes('sehat')) return 'am-pill--success'
  if (k.includes('luka') || k.includes('sakit')) return 'am-pill--danger'
  return 'am-pill--info'
}

function statusTone(status = '') {
  const s = status.toLowerCase()
  if (s.includes('diselamatkan')) return 'am-pill--success'
  if (s.includes('penanganan')) return 'am-pill--info'
  return 'am-pill--warning'
}

function statusIcon(status = '') {
  const s = status.toLowerCase()
  if (s.includes('diselamatkan')) return 'fa-solid fa-circle-check'
  if (s.includes('penanganan')) return 'fa-solid fa-shield-heart'
  return 'fa-solid fa-clock'
}

function onImgError(e) {
  e.target.src = fallbackCat
}

async function load() {
  try {
    ;[laporanList.value, options.value] = await Promise.all([
      getReports(auth.user.id),
      getOptions(),
    ])
    if (myReports.value.length > 0 && activeTab.value === 'all' && !isModalOpen.value) {
      // biarkan default atau tetap pada pilihan user
    }
  } catch (err) {
    error.value = 'Gagal memuat laporan: ' + err.message
  } finally {
    loading.value = false
  }
}

onMounted(load)

function openModal(item) {
  laporan.value = { ...item }
  isModalOpen.value = true
  isEditing.value = false
}

function closeModal() {
  isModalOpen.value = false
}

function toggleEditMode() {
  isEditing.value = !isEditing.value
}

async function saveEdit() {
  const l = laporan.value
  try {
    await updateReport(l.id, {
      kondisi_kucing: l.kondisiId,
      jenis_kelamin: l.genderId,
      jenis_kucing: l.rasId,
      deskripsi: l.deskripsi,
    })
    closeModal()
    await load()
    alert('Perubahan laporan berhasil disimpan!')
  } catch (err) {
    alert('Gagal menyimpan: ' + err.message)
  }
}

async function deleteReport() {
  if (!confirm('Apakah Anda yakin ingin menghapus laporan ini?')) return
  try {
    await removeReport(laporan.value.id)
    closeModal()
    await load()
  } catch {
    alert('Laporan yang sudah ditangani tidak bisa dihapus.')
  }
}
</script>
