<template>
  <main>
    <div class="main-header">
      <h1>Dashboard Shelter</h1>
      <span class="breadcrumb">SHELTER / BERANDA</span>
    </div>

    <p v-if="verifiedToast" class="sh-verified-toast" role="status">
      <i class="fa-solid fa-circle-check"></i>
      <span>Selamat! Akun sheltermu sudah terverifikasi. Seluruh fitur operasional Shelter kini aktif.</span>
      <button type="button" class="sh-toast-close" @click="verifiedToast = false" aria-label="Tutup">&times;</button>
    </p>

    <p v-if="loading" class="state-msg"><i class="fa-solid fa-spinner fa-spin"></i> Memuat data operasional...</p>
    <p v-if="error" class="state-msg error">{{ error }}</p>

    <template v-if="!loading">
      <!-- Banner Sapaan Shelter -->
      <section class="sh-hero">
        <div>
          <span class="sh-hero__kicker">
            <i class="fa-solid fa-circle-check"></i> Shelter Terverifikasi
          </span>
          <h2>{{ auth.displayName || 'Shelter Anda' }}</h2>
          <p>Pantau adopsi, pengajuan masuk, campaign donasi, dan laporan kucing terlantar dalam satu tempat.</p>
        </div>
        <div class="sh-hero__actions">
          <router-link to="/adopsi" class="sh-btn sh-btn--cream">
            <i class="fa-solid fa-plus"></i> Tambah Kucing Adopsi
          </router-link>
          <router-link to="/donasi" class="sh-btn sh-btn--cream-outline">
            <i class="fa-solid fa-hand-holding-heart"></i> Buat Campaign Donasi
          </router-link>
        </div>
      </section>

      <!-- KPI Real-Time -->
      <section class="sh-kpi-grid">
        <article class="sh-kpi-card">
          <span class="sh-kpi-icon sh-kpi-icon--sage"><i class="fa-solid fa-paw"></i></span>
          <span class="sh-kpi-label">Kucing Siap Adopsi</span>
          <strong class="sh-kpi-value tabular-nums">{{ stats.readyCats }}</strong>
          <span class="sh-kpi-sub tabular-nums">{{ stats.adoptedCats }} sudah diadopsi</span>
        </article>

        <article class="sh-kpi-card">
          <span class="sh-kpi-icon sh-kpi-icon--honey"><i class="fa-solid fa-file-signature"></i></span>
          <span class="sh-kpi-label">Pengajuan Menunggu Review</span>
          <strong class="sh-kpi-value tabular-nums">{{ stats.pendingApps }}</strong>
          <span class="sh-kpi-sub tabular-nums">{{ stats.totalApps }} total pengajuan</span>
        </article>

        <article class="sh-kpi-card">
          <span class="sh-kpi-icon sh-kpi-icon--terra"><i class="fa-solid fa-hand-holding-heart"></i></span>
          <span class="sh-kpi-label">Total Dana Terkumpul</span>
          <strong class="sh-kpi-value tabular-nums">{{ formatRupiah(stats.totalFunds) }}</strong>
          <span class="sh-kpi-sub tabular-nums">{{ stats.activeCampaigns }} campaign aktif</span>
        </article>

        <article class="sh-kpi-card">
          <span class="sh-kpi-icon sh-kpi-icon--danger"><i class="fa-solid fa-inbox"></i></span>
          <span class="sh-kpi-label">Laporan Belum Ditangani</span>
          <strong class="sh-kpi-value tabular-nums">{{ stats.pendingReports }}</strong>
          <span class="sh-kpi-sub">Perlu tindak lanjut</span>
        </article>
      </section>

      <!-- Aktivitas Terbaru -->
      <div class="sh-two-col">
        <section class="sh-panel">
          <div class="sh-panel__head">
            <h3>Pengajuan Adopsi Terbaru</h3>
            <router-link to="/adopsi" class="sh-link">Kelola Adopsi</router-link>
          </div>
          <div v-if="stats.latestApps.length === 0" class="sh-empty">
            <i class="fa-regular fa-folder-open"></i>
            Belum ada pengajuan adopsi masuk.
          </div>
          <div v-else class="sh-list">
            <div v-for="app in stats.latestApps" :key="app.id_pengajuan" class="sh-list-item">
              <div>
                <strong>{{ app.adopsi?.headline || 'Kucing' }}</strong>
                <small>{{ formatDate(app.created_at) }}</small>
              </div>
              <span class="am-pill" :class="appTone(app.status)">{{ app.status }}</span>
            </div>
          </div>
        </section>

        <section class="sh-panel">
          <div class="sh-panel__head">
            <h3>Laporan Kucing Terbaru</h3>
            <router-link to="/lapor" class="sh-link">Lihat Laporan</router-link>
          </div>
          <div v-if="stats.latestReports.length === 0" class="sh-empty">
            <i class="fa-regular fa-flag"></i>
            Belum ada laporan masuk.
          </div>
          <div v-else class="sh-list">
            <div v-for="rep in stats.latestReports" :key="rep.id_lapor" class="sh-list-item">
              <div>
                <strong>{{ rep.headline }}</strong>
                <small>{{ rep.lokasi }} &bull; {{ formatDate(rep.created_at) }}</small>
              </div>
              <span class="am-pill" :class="repTone(rep.status_lapor)">{{ rep.status_lapor }}</span>
            </div>
          </div>
        </section>
      </div>
    </template>
  </main>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { getShelterDashboardStats } from '@/services/shelterService'
import { formatRupiah } from '@/services/donasiService'

const auth = useAuthStore()
const loading = ref(true)
const error = ref('')
const verifiedToast = ref(false)
const stats = ref({
  readyCats: 0,
  adoptedCats: 0,
  totalCats: 0,
  pendingApps: 0,
  totalApps: 0,
  activeCampaigns: 0,
  totalFunds: 0,
  pendingReports: 0,
  latestApps: [],
  latestReports: [],
})

function formatDate(d) {
  return new Date(d).toLocaleDateString('id-ID', { dateStyle: 'medium' })
}

function appTone(status = '') {
  if (status === 'Adopsi Disetujui') return 'am-pill--success'
  if (status === 'Ditolak') return 'am-pill--danger'
  return 'am-pill--warning'
}

function repTone(status = '') {
  if (status === 'Sudah Diselamatkan') return 'am-pill--success'
  if (status === 'Dalam Penanganan') return 'am-pill--info'
  return 'am-pill--warning'
}

onMounted(async () => {
  if (sessionStorage.getItem('adoptmeow_shelter_verified_toast') === '1') {
    verifiedToast.value = true
    sessionStorage.removeItem('adoptmeow_shelter_verified_toast')
  }
  try {
    const shelterId = auth.shelterInfo?.id_shelter
    if (!shelterId) return
    stats.value = await getShelterDashboardStats(shelterId)
  } catch (err) {
    error.value = 'Gagal memuat statistik shelter: ' + err.message
  } finally {
    loading.value = false
  }
})
</script>
