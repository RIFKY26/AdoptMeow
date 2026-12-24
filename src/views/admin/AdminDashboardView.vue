<template>
  <main>
    <div class="main-header">
      <h1>Verifikasi Shelter</h1>
      <span class="breadcrumb">ADMIN / VERIFIKASI SHELTER</span>
    </div>

    <div v-if="migrationMissing" class="ad-alert">
      <i class="fa-solid fa-database"></i>
      <div>
        <strong>Migrasi Admin belum dijalankan.</strong>
        <p>Jalankan <code>supabase/admin-verification-migration.sql</code> di SQL Editor Supabase agar Panel Admin aktif.</p>
      </div>
    </div>

    <p v-if="notice" class="ad-notice" :class="noticeType === 'error' ? 'is-error' : 'is-success'">
      {{ notice }}
    </p>

    <p v-if="loading" class="state-msg"><i class="fa-solid fa-spinner fa-spin"></i> Memuat pengajuan shelter...</p>

    <template v-if="!loading && !migrationMissing">
      <!-- 3 KPI Cards -->
      <section class="ad-kpi-grid">
        <article class="ad-kpi-card">
          <span class="ad-kpi-icon is-warning"><i class="fa-solid fa-clock"></i></span>
          <span class="ad-kpi-label">Menunggu Verifikasi</span>
          <strong class="ad-kpi-value tabular-nums">{{ countPending }}</strong>
        </article>
        <article class="ad-kpi-card">
          <span class="ad-kpi-icon is-success"><i class="fa-solid fa-circle-check"></i></span>
          <span class="ad-kpi-label">Shelter Terverifikasi</span>
          <strong class="ad-kpi-value tabular-nums">{{ countApproved }}</strong>
        </article>
        <article class="ad-kpi-card">
          <span class="ad-kpi-icon is-danger"><i class="fa-solid fa-circle-xmark"></i></span>
          <span class="ad-kpi-label">Ditolak</span>
          <strong class="ad-kpi-value tabular-nums">{{ countRejected }}</strong>
        </article>
      </section>

      <!-- Filter Tabs & Search -->
      <div class="sh-toolbar">
        <div class="sh-tabs">
          <button
            v-for="t in tabs"
            :key="t.value"
            type="button"
            class="sh-tab"
            :class="{ 'is-active': activeTab === t.value }"
            @click="activeTab = t.value"
          >
            {{ t.label }}
          </button>
        </div>
        <input
          v-model="search"
          type="search"
          placeholder="Cari nama, email, atau lokasi..."
          class="ad-search"
        />
      </div>

      <div v-if="filteredRows.length === 0" class="sh-empty">
        <i class="fa-regular fa-folder-open"></i>
        Tidak ada pengajuan shelter pada filter ini.
      </div>

      <div v-else class="sh-table-wrap">
        <table class="sh-table">
          <thead>
            <tr>
              <th>Shelter</th>
              <th>Kontak &amp; Lokasi</th>
              <th>Status</th>
              <th>Terakhir Diajukan</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in filteredRows" :key="row.id_shelter">
              <td>
                <strong>{{ row.nama_shelter }}</strong>
                <div style="font-size:12px;color:var(--ink-muted);">{{ row.email || '-' }}</div>
              </td>
              <td>
                <div>{{ row.lokasi || '-' }}</div>
                <small style="color:var(--ink-muted);">{{ row.phone || '-' }}</small>
              </td>
              <td>
                <div style="display:flex;flex-wrap:wrap;gap:6px;">
                  <span class="am-pill" :class="rowTone(row)">{{ rowLabel(row) }}</span>
                  <span
                    v-if="row.status_verifikasi === 'menunggu'"
                    class="am-pill"
                    :class="hasProof(row) ? 'am-pill--info' : 'am-pill--neutral'"
                  >
                    {{ hasProof(row) ? 'Siap Ditinjau' : 'Belum Kirim Bukti' }}
                  </span>
                </div>
              </td>
              <td>{{ formatDateTime(row.submitted_at || row.updated_at) }}</td>
              <td>
                <button type="button" class="sh-btn sh-btn--primary sh-btn--sm" @click="openReview(row)">
                  <i class="fa-solid fa-magnifying-glass"></i> Tinjau
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </template>
  </main>

  <!-- Modal Review Bukti Shelter -->
  <div v-if="selected" class="modal-overlay" @click.self="closeReview">
    <div class="modal-content" style="max-width:680px;">
      <div class="modal-header">
        <h3>Tinjau Pengajuan: {{ selected.nama_shelter }}</h3>
        <button type="button" class="modal-close" @click="closeReview">&times;</button>
      </div>

      <div class="modal-body ad-modal-body">
        <div class="ad-meta-grid">
          <div><span>Email</span><strong>{{ selected.email || '-' }}</strong></div>
          <div><span>Role Saat Ini</span><strong>{{ selected.role || '-' }}</strong></div>
          <div><span>ID Shelter</span><strong class="tabular-nums">#{{ selected.id_shelter }}</strong></div>
          <div><span>Terakhir Diajukan</span><strong>{{ formatDateTime(selected.submitted_at || selected.updated_at) }}</strong></div>
          <div><span>Lokasi</span><strong>{{ selected.lokasi || '-' }}</strong></div>
          <div><span>Status</span><span class="am-pill" :class="rowTone(selected)">{{ rowLabel(selected) }}</span></div>
        </div>

        <div class="ad-bio-box">
          <span>Deskripsi</span>
          <p>{{ selected.bio || 'Belum ada deskripsi.' }}</p>
        </div>

        <div class="ad-ext-links">
          <a
            v-if="safeExternalUrl(selected.link_sosmed)"
            :href="safeExternalUrl(selected.link_sosmed)"
            target="_blank"
            rel="noopener noreferrer"
            class="sh-btn sh-btn--outline sh-btn--sm"
          >
            <i class="fa-solid fa-arrow-up-right-from-square"></i> Buka Link Sosmed
          </a>
          <a
            v-if="whatsappUrl(selected.phone)"
            :href="whatsappUrl(selected.phone)"
            target="_blank"
            rel="noopener noreferrer"
            class="sh-btn sh-btn--sage sh-btn--sm"
          >
            <i class="fa-brands fa-whatsapp"></i> Hubungi WhatsApp
          </a>
        </div>

        <div class="ad-proof-box">
          <h4>Bukti Verifikasi (Bucket Privat)</h4>
          <p v-if="loadingProof" style="font-size:13px;color:var(--ink-muted);">Memuat tautan privat...</p>
          <template v-else>
            <div v-if="proofPhotoUrl" style="margin-top:8px;">
              <img :src="proofPhotoUrl" alt="Foto bukti tempat shelter" class="ad-proof-img" />
            </div>
            <p v-else style="font-size:13px;color:var(--ink-muted);">Belum ada foto bukti diunggah.</p>

            <div v-if="proofDocUrl" style="margin-top:10px;">
              <a :href="proofDocUrl" target="_blank" rel="noopener noreferrer" class="sh-btn sh-btn--outline sh-btn--sm">
                <i class="fa-solid fa-file-arrow-down"></i> Buka Dokumen Pendukung
              </a>
            </div>
          </template>
        </div>

        <label class="sh-field">
          <span>Catatan / Alasan Penolakan</span>
          <textarea
            v-model="note"
            rows="3"
            placeholder="Wajib diisi bila menolak pengajuan atau mencabut verifikasi..."
          ></textarea>
        </label>

        <div class="ad-review-actions">
          <button
            v-if="selected.status_verifikasi !== 'disetujui'"
            type="button"
            class="sh-btn sh-btn--sage"
            :disabled="processing"
            @click="decide('setujui')"
          >
            <i class="fa-solid fa-circle-check"></i> Setujui Shelter
          </button>
          <button
            v-if="selected.status_verifikasi === 'menunggu'"
            type="button"
            class="sh-btn sh-btn--danger"
            :disabled="processing"
            @click="decide('tolak')"
          >
            <i class="fa-solid fa-circle-xmark"></i> Tolak Pengajuan
          </button>
          <button
            v-if="selected.status_verifikasi === 'disetujui'"
            type="button"
            class="sh-btn sh-btn--danger"
            :disabled="processing"
            @click="decide('cabut')"
          >
            <i class="fa-solid fa-ban"></i> Cabut Verifikasi
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import {
  listShelterRequests,
  reviewShelterRequest,
  getVerificationSignedUrl,
  isMigrationMissingError,
  safeExternalUrl,
  whatsappUrl,
} from '@/services/adminService'

const rows = ref([])
const loading = ref(true)
const migrationMissing = ref(false)
const activeTab = ref('menunggu')
const search = ref('')
const notice = ref('')
const noticeType = ref('success')

const selected = ref(null)
const note = ref('')
const proofPhotoUrl = ref('')
const proofDocUrl = ref('')
const loadingProof = ref(false)
const processing = ref(false)

const tabs = [
  { value: 'menunggu', label: 'Menunggu' },
  { value: 'disetujui', label: 'Terverifikasi' },
  { value: 'ditolak', label: 'Ditolak' },
  { value: 'semua', label: 'Semua' },
]

const countPending = computed(() => rows.value.filter((r) => r.status_verifikasi === 'menunggu').length)
const countApproved = computed(() => rows.value.filter((r) => r.status_verifikasi === 'disetujui').length)
const countRejected = computed(() => rows.value.filter((r) => r.status_verifikasi === 'ditolak').length)

const filteredRows = computed(() => {
  const q = search.value.trim().toLowerCase()
  return rows.value.filter((r) => {
    const matchTab = activeTab.value === 'semua' || r.status_verifikasi === activeTab.value
    const matchQ =
      !q ||
      [r.nama_shelter, r.email, r.lokasi].some((v) => String(v || '').toLowerCase().includes(q))
    return matchTab && matchQ
  })
})

function hasProof(row) {
  return Boolean(row.submitted_at || row.foto_bukti)
}

function rowLabel(row) {
  if (row.status_verifikasi === 'disetujui') return 'Terverifikasi'
  if (row.status_verifikasi === 'ditolak') return 'Ditolak'
  return 'Menunggu'
}

function rowTone(row) {
  if (row.status_verifikasi === 'disetujui') return 'am-pill--success'
  if (row.status_verifikasi === 'ditolak') return 'am-pill--danger'
  return 'am-pill--warning'
}

function formatDateTime(iso) {
  if (!iso) return '-'
  return new Date(iso).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' })
}

async function load() {
  loading.value = true
  try {
    rows.value = await listShelterRequests()
  } catch (err) {
    if (isMigrationMissingError(err)) {
      migrationMissing.value = true
    } else {
      noticeType.value = 'error'
      notice.value = 'Gagal memuat pengajuan shelter: ' + err.message
    }
  } finally {
    loading.value = false
  }
}

onMounted(load)

async function openReview(row) {
  selected.value = row
  note.value = row.catatan_admin || ''
  proofPhotoUrl.value = ''
  proofDocUrl.value = ''
  loadingProof.value = true
  try {
    const [photo, doc] = await Promise.all([
      getVerificationSignedUrl(row.foto_bukti, 300),
      getVerificationSignedUrl(row.dokumen_pendukung, 300),
    ])
    proofPhotoUrl.value = photo || ''
    proofDocUrl.value = doc || ''
  } finally {
    loadingProof.value = false
  }
}

function closeReview() {
  selected.value = null
}

async function decide(keputusan) {
  if (!selected.value) return
  if (keputusan === 'tolak' && !note.value.trim()) {
    alert('Wajib mengisi alasan penolakan sebelum menolak pengajuan.')
    return
  }
  if (keputusan === 'cabut' && !confirm(`Cabut verifikasi untuk "${selected.value.nama_shelter}"?`)) {
    return
  }
  processing.value = true
  notice.value = ''
  try {
    await reviewShelterRequest(selected.value.id_shelter, keputusan, note.value)
    noticeType.value = 'success'
    notice.value =
      keputusan === 'setujui'
        ? `Shelter "${selected.value.nama_shelter}" berhasil disetujui.`
        : keputusan === 'tolak'
          ? `Pengajuan "${selected.value.nama_shelter}" telah ditolak.`
          : `Verifikasi "${selected.value.nama_shelter}" telah dicabut.`
    closeReview()
    await load()
  } catch (err) {
    noticeType.value = 'error'
    notice.value = 'Gagal memproses keputusan: ' + err.message
  } finally {
    processing.value = false
  }
}
</script>

<style scoped>
.ad-alert,
.ad-notice {
  display: flex;
  gap: 10px;
  padding: 14px 16px;
  border-radius: var(--radius-lg);
  margin-bottom: 18px;
  font-size: 13.5px;
}

.ad-alert {
  background: var(--status-warning-bg);
  color: var(--status-warning-text);
}

.ad-notice.is-success {
  background: var(--status-success-bg);
  color: var(--status-success-text);
}

.ad-notice.is-error {
  background: var(--status-danger-bg);
  color: var(--status-danger-text);
}

.ad-kpi-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 22px;
}

.ad-kpi-card {
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-xl);
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.ad-kpi-icon {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.ad-kpi-icon.is-warning { background: var(--status-warning-bg); color: var(--status-warning-text); }
.ad-kpi-icon.is-success { background: var(--status-success-bg); color: var(--status-success-text); }
.ad-kpi-icon.is-danger { background: var(--status-danger-bg); color: var(--status-danger-text); }

.ad-kpi-label { font-size: 12.5px; color: var(--ink-secondary); font-weight: 600; }
.ad-kpi-value { font-family: var(--font-display); font-size: 28px; font-weight: 800; color: var(--ink-primary); }

.ad-search {
  min-width: 240px;
  padding: 9px 14px;
  border-radius: var(--radius-pill);
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface);
  color: var(--ink-primary);
  font-size: 13.5px;
}

.ad-modal-body {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.ad-meta-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px 14px;
  padding: 14px;
  border-radius: var(--radius-md);
  background: var(--bg-main);
  border: 1px solid var(--border-subtle);
  font-size: 13px;
}

.ad-meta-grid span { display: block; font-size: 11px; color: var(--ink-muted); font-weight: 700; text-transform: uppercase; }
.ad-bio-box span { display: block; font-size: 12px; color: var(--ink-muted); font-weight: 700; margin-bottom: 4px; }
.ad-bio-box p { font-size: 13.5px; color: var(--ink-secondary); line-height: 1.55; }
.ad-ext-links { display: flex; flex-wrap: wrap; gap: 8px; }

.ad-proof-box {
  padding: 14px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-subtle);
  background: var(--bg-main);
}

.ad-proof-box h4 { font-size: 14px; }
.ad-proof-img { width: 100%; max-height: 300px; object-fit: contain; border-radius: var(--radius-md); background: var(--bg-surface); }

.ad-review-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  justify-content: flex-end;
}

@media (max-width: 720px) {
  .ad-kpi-grid,
  .ad-meta-grid {
    grid-template-columns: 1fr;
  }
}
</style>
