<template>
    <main>
      <!-- HEADER -->
      <div class="main-header">
        <h1>Lapor</h1>
      <span class="breadcrumb">LAPOR / DAFTAR LAPORAN</span>
    </div>

    <p v-if="loading" class="state-msg"><i class="fa-solid fa-spinner fa-spin"></i> Memuat...</p>
    <p v-if="error" class="state-msg error">{{ error }}</p>


    <div class="lapor-controls">
      <router-link to="/form-lapor" class="btn btn-primary">
          <i class="fa-solid fa-plus"></i>
          Laporkan
      </router-link>
      </div>

      <!-- GRID LAPORAN -->
      <section class="report-grid">
        <div v-for="lapor in laporanList" :key="lapor.id" class="report-card">
          <img :src="lapor.image" :alt="'Laporan ' + lapor.headline" />
          <div class="report-card-content">
            <div class="report-card-header">
              <h2>{{ lapor.headline }}</h2>
              <span>• {{ lapor.date }}</span>
            </div>

            <div class="cat-info">
              <span>
                <i :class="lapor.gender === 'Betina' ? 'fa-solid fa-venus' : 'fa-solid fa-mars'"></i> 
                {{ lapor.gender }}
              </span>
            <span><i class="fa-solid fa-paw"></i> {{ lapor.ras }}</span>
            <span><i class="fa-solid fa-kit-medical"></i> {{ lapor.kondisi }}</span>
            </div>

            <p>{{ lapor.deskripsi }}</p>

            <div class="card-actions">
              <button class="btn btn-warning" @click="openModal(lapor)">Lihat Detail</button>
            <button 
              v-if="lapor.status === 'Diselamatkan'" 
              class="btn btn-info"
              disabled
            >
              <i class="fa-solid fa-check"></i>
              <span>Sudah Diselamatkan</span>
            </button>
            <button 
              v-else 
              class="btn btn-pending"
              disabled
            >
              <i class="fa-solid fa-clock"></i>
              <span>Menunggu Tindakan</span>
            </button>
            </div>
          </div>
        </div>
      </section>
    </main>

    <!-- MODAL DETAIL / EDIT -->
    <div v-if="isModalOpen" class="modal-overlay" @click.self="closeModal">
      <div class="modal-content">
        <div class="modal-header">
          <h3>{{ isEditing ? 'Edit Laporan' : 'Detail Laporan' }}</h3>
          <button class="modal-close" @click="closeModal">&times;</button>
        </div>

        <div class="modal-body">
          <!-- MODE DETAIL -->
          <div v-if="!isEditing">
            <div class="modal-content-grid">
              <img :src="laporan.image" alt="Foto Kucing" class="modal-image" />
              <div class="modal-info">
                <div class="info-field">
                  <label>Kondisi</label>
                  <span>{{ laporan.kondisi }}</span>
                </div>
                <div class="info-field">
                  <label>Jenis Kelamin</label>
                  <span>{{ laporan.gender }}</span>
                </div>
                <div class="info-field">
                  <label>Ras Kucing</label>
                  <span>{{ laporan.ras }}</span>
                </div>
              </div>
            </div>

            <div class="modal-section">
              <h4>Deskripsi</h4>
              <p>{{ laporan.deskripsi }}</p>
            </div>

            <div class="modal-section">
              <h4>Status</h4>
              <span
                class="status-badge"
                :class="{
                  rescued: laporan.status === 'Diselamatkan',
                  pending: laporan.status === 'Menunggu Tindakan',
                }"
              >
                {{ laporan.status }}
              </span>

            <template v-if="laporan.status === 'Diselamatkan' && laporan.shelter">
                <p class="rescued-by">Diselamatkan oleh:</p>
                <div class="shelter-info">
                <div class="icon"><i class="fa-solid fa-building"></i></div>
                  <span>{{ laporan.shelter }}</span>
                </div>
              </template>
            </div>
          </div>

          <!-- MODE EDIT -->
          <form v-else @submit.prevent="saveEdit">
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
              <button type="button" class="btn btn-secondary" @click="toggleEditMode">Batal</button>
              <button type="submit" class="btn btn-warning">Simpan</button>
            </div>
          </form>
        </div>

        <div v-if="!isEditing && laporan.isOwner" class="modal-footer">
        <button class="btn btn-secondary" @click="deleteReport">Hapus</button>
        <button class="btn btn-primary" @click="toggleEditMode">Ubah</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { getReports, updateReport, deleteReport as removeReport } from '@/services/laporService'
import { getOptions } from '@/services/kucingService'

const auth = useAuthStore()
const laporanList = ref([])
const options = ref({ breeds: [], genders: [], conditions: [] })
const loading = ref(true)
const error = ref('')
const isModalOpen = ref(false)
const isEditing = ref(false)
const laporan = ref({})

async function load() {
  try {
    ;[laporanList.value, options.value] = await Promise.all([getReports(auth.user.id), getOptions()])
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

<style scoped>
/* Ensure Font Awesome is loaded */

@import '@/assets/detail-modal.css';

/* Import lapor.css untuk styling dasar */

/* Font Family - Sama dengan aplikasi */
.lapor-controls,
.report-grid,
.report-card,
.report-card *,
.modal-content,
.modal-content * {
  font-family: 'Poppins', sans-serif;
}

/* Lapor Controls */
.lapor-controls {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 25px;
}

.btn-primary {
  background-color: var(--secondary-color);
  color: white;
  border: none;
  padding: 10px 18px;
  border-radius: 8px;
  font-weight: 500;
  font-size: 14px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  text-decoration: none;
  transition: all 0.2s ease;
  cursor: pointer;
  white-space: nowrap;
}

.btn-primary:hover {
  background-color: var(--blue-dark);
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(59, 130, 246, 0.3);
}

/* Report Grid */
.report-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 25px;
}

/* Report Card */
.report-card {
  background-color: var(--white);
  border: 1px solid var(--border-color);
  border-radius: 12px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: var(--shadow);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.report-card:hover {
  transform: translateY(-4px);
  box-shadow: 0px 6px 20px rgba(0, 0, 0, 0.12);
}

.report-card img {
  width: 100%;
  height: 250px;
  object-fit: cover;
}

.report-card-content {
  padding: 20px;
  display: flex;
  flex-direction: column;
  flex-grow: 1;
}

.report-card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 15px;
  gap: 10px;
}

.report-card-header h2 {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-dark);
  margin: 0;
  flex-grow: 1;
  font-family: 'Poppins', sans-serif;
}

.report-card-header span {
  font-size: 13px;
  color: var(--text-light);
  white-space: nowrap;
  font-family: 'Poppins', sans-serif;
}

.cat-info {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 15px;
}

.cat-info span {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background-color: var(--blue-light);
  color: var(--secondary-color);
  font-size: 12px;
  font-weight: 500;
  padding: 6px 12px;
  border-radius: 20px;
  font-family: 'Poppins', sans-serif;
}

.cat-info i {
  color: var(--secondary-color) !important;
  font-size: 12px !important;
  display: inline-block !important;
  font-family: "Font Awesome 6 Free" !important;
  font-weight: 900 !important;
  font-style: normal !important;
  -webkit-font-smoothing: antialiased !important;
  -moz-osx-font-smoothing: grayscale !important;
  vertical-align: middle !important;
  width: 14px !important;
  text-align: center !important;
  line-height: 1 !important;
}

/* Ensure icons are visible with :deep() */
:deep(.cat-info i.fa-venus),
:deep(.cat-info i.fa-paw),
:deep(.cat-info i.fa-kit-medical),
:deep(.cat-info i.fa-mars) {
  font-family: "Font Awesome 6 Free" !important;
  font-weight: 900 !important;
  display: inline-block !important;
  visibility: visible !important;
  opacity: 1 !important;
  color: var(--secondary-color) !important;
}


.report-card-content p {
  font-size: 14px;
  color: var(--text-dark);
  line-height: 1.6;
  margin-bottom: 20px;
  flex-grow: 1;
  font-family: 'Poppins', sans-serif;
}

.card-actions {
  display: flex;
  gap: 10px;
  margin-top: auto;
  flex-wrap: wrap;
}

.btn {
  padding: 10px 15px;
  border-radius: 8px;
  font-weight: 500;
  font-size: 14px;
  font-family: 'Poppins', sans-serif;
  cursor: pointer;
  border: none;
  transition: all 0.2s ease;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  text-decoration: none;
}

.btn-warning {
  background-color: var(--yellow-color);
  color: var(--text-dark);
}

.btn-warning:hover {
  opacity: 0.9;
}

.btn-info {
  background-color: var(--secondary-color);
  color: white;
  pointer-events: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.btn-info i {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  visibility: visible !important;
  opacity: 1 !important;
  font-size: 14px !important;
  font-family: "Font Awesome 6 Free" !important;
  font-weight: 900 !important;
  width: auto !important;
  height: auto !important;
  line-height: 1 !important;
  color: white !important;
}

.btn-info span {
  display: inline-flex;
  align-items: center;
}

.btn-pending {
  background-color: #F59E0B;
  color: white;
  pointer-events: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.btn-pending i {
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  visibility: visible !important;
  opacity: 1 !important;
  font-size: 14px !important;
  font-family: "Font Awesome 6 Free" !important;
  font-weight: 900 !important;
  width: auto !important;
  height: auto !important;
  line-height: 1 !important;
  color: white !important;
}

.btn-pending span {
  display: inline-flex;
  align-items: center;
}

.btn-secondary {
  background-color: var(--bg-light);
  color: var(--text-dark);
  border: 1px solid var(--border-color);
}

.btn-secondary:hover {
  background-color: #E0E0E0;
}

/* Form Styles */
.form-group {
  margin-bottom: 15px;
  display: flex;
  flex-direction: column;
}

.form-group label {
  font-weight: 500;
  font-size: 14px;
  color: var(--text-dark);
  margin-bottom: 5px;
}

.form-group input,
.form-group select,
.form-group textarea {
  border: 1px solid var(--border-color);
  border-radius: 8px;
  padding: 12px;
  font-size: 14px;
  font-family: 'Poppins', sans-serif;
  background-color: var(--white);
  color: var(--text-dark);
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  outline: none;
  border-color: var(--secondary-color);
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
}

/* Status Badge */
.status-badge {
  display: inline-block;
  padding: 8px 16px;
  border-radius: 20px;
  font-weight: 600;
  font-size: 13px;
  color: white;
  margin-top: 10px;
}

.status-badge.rescued {
  background-color: var(--secondary-color);
}

.status-badge.pending {
  background-color: #F59E0B;
}

/* Responsive */
@media (max-width: 768px) {
  .lapor-controls {
    justify-content: stretch;
  }

  .btn-primary {
    width: 100%;
    justify-content: center;
  }

  .report-grid {
    grid-template-columns: 1fr;
  }

  .report-card img {
    height: 200px;
  }

  .card-actions {
    flex-direction: column;
  }

  .card-actions .btn {
    width: 100%;
    justify-content: center;
  }
}
</style>
