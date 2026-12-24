<template>
  <main>
    <div class="main-header">
      <h1>Laporan Masuk</h1>
      <span class="breadcrumb">SHELTER / LAPORAN MASUK</span>
    </div>

    <p v-if="loading" class="state-msg"><i class="fa-solid fa-spinner fa-spin"></i> Memuat laporan masuk...</p>
    <p v-if="error" class="state-msg error">{{ error }}</p>

    <template v-if="!loading">
      <div class="sh-toolbar">
        <div class="sh-tabs">
          <button
            v-for="f in filters"
            :key="f.value"
            type="button"
            class="sh-tab"
            :class="{ 'is-active': statusFilter === f.value }"
            @click="statusFilter = f.value"
          >
            {{ f.label }}
          </button>
        </div>
      </div>

      <div v-if="filteredReports.length === 0" class="sh-empty">
        <i class="fa-regular fa-flag"></i>
        Tidak ada laporan pada filter status ini.
      </div>

      <div v-else class="sh-grid">
        <article v-for="rep in filteredReports" :key="rep.id_lapor" class="sh-card">
          <div class="sh-card__media">
            <img :src="rep.image || fallbackCat" :alt="rep.headline" @error="onImgErr" />
          </div>
          <div class="sh-card__body">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
              <span class="am-pill" :class="statusTone(rep.status_lapor)">{{ rep.status_lapor }}</span>
              <small style="color:var(--ink-muted);">{{ rep.dateLabel }}</small>
            </div>
            <h3 class="sh-card__title">{{ rep.headline }}</h3>
            <p class="sh-card__meta">
              <i class="fa-solid fa-location-dot"></i> {{ rep.lokasi }} &bull; {{ rep.rasLabel }} &bull; {{ rep.kondisiLabel }}
            </p>
            <p class="sh-card__meta" style="display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;">
              {{ rep.deskripsi }}
            </p>

            <div class="sh-card__actions" style="flex-direction:column;align-items:stretch;">
              <select
                :value="rep.status_lapor"
                @change="onStatusChange(rep, $event.target.value)"
                style="padding:7px 10px;border-radius:var(--radius-md);border:1px solid var(--border-subtle);background:var(--bg-surface-alt);color:var(--ink-primary);font-size:12.5px;"
              >
                <option value="Menunggu Tindakan">Menunggu Tindakan</option>
                <option value="Dalam Penanganan">Dalam Penanganan</option>
                <option value="Sudah Diselamatkan">Sudah Diselamatkan</option>
              </select>
              <button
                v-if="rep.id_adopter"
                type="button"
                class="sh-btn sh-btn--outline sh-btn--sm"
                @click="contactReporter(rep)"
              >
                <i class="fa-solid fa-comments"></i> Hubungi Pelapor
              </button>
            </div>
          </div>
        </article>
      </div>
    </template>
  </main>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useChat } from '@/composables/useChat'
import { getShelterReports, updateReportStatus } from '@/services/shelterService'
import fallbackCat from '@/assets/images/kucing.svg'

const auth = useAuthStore()
const { startConversationWith } = useChat()

const reports = ref([])
const loading = ref(true)
const error = ref('')
const statusFilter = ref('all')

const filters = [
  { value: 'all', label: 'Semua' },
  { value: 'Menunggu Tindakan', label: 'Menunggu' },
  { value: 'Dalam Penanganan', label: 'Penanganan' },
  { value: 'Sudah Diselamatkan', label: 'Diselamatkan' },
]

const filteredReports = computed(() =>
  statusFilter.value === 'all'
    ? reports.value
    : reports.value.filter((r) => r.status_lapor === statusFilter.value),
)

function statusTone(status = '') {
  if (status === 'Sudah Diselamatkan') return 'am-pill--success'
  if (status === 'Dalam Penanganan') return 'am-pill--info'
  return 'am-pill--warning'
}

function onImgErr(e) {
  e.target.src = fallbackCat
}

async function load() {
  try {
    reports.value = await getShelterReports()
  } catch (err) {
    error.value = 'Gagal memuat laporan: ' + err.message
  } finally {
    loading.value = false
  }
}

onMounted(load)

async function onStatusChange(rep, nextStatus) {
  try {
    await updateReportStatus(rep.id_lapor, nextStatus, auth.shelterInfo?.id_shelter)
    await load()
  } catch (err) {
    alert('Gagal memperbarui status laporan: ' + err.message)
  }
}

async function contactReporter(rep) {
  await startConversationWith({
    auth,
    idAdopter: rep.id_adopter,
    idShelter: auth.shelterInfo?.id_shelter,
    idLapor: rep.id_lapor,
  })
}
</script>
