<template>
  <main>
    <div class="main-header">
      <h1>Kelola Donasi</h1>
      <span class="breadcrumb">SHELTER / KELOLA DONASI</span>
    </div>

    <p v-if="loading" class="state-msg"><i class="fa-solid fa-spinner fa-spin"></i> Memuat data donasi...</p>
    <p v-if="error" class="state-msg error">{{ error }}</p>

    <template v-if="!loading">
      <div class="sh-toolbar">
        <div class="sh-tabs">
          <button type="button" class="sh-tab" :class="{ 'is-active': tab === 'campaigns' }" @click="tab = 'campaigns'">
            Campaign Donasi Saya ({{ campaigns.length }})
          </button>
          <button type="button" class="sh-tab" :class="{ 'is-active': tab === 'history' }" @click="tab = 'history'">
            Riwayat Donasi Masuk ({{ donations.length }})
          </button>
        </div>

        <button v-if="tab === 'campaigns'" type="button" class="sh-btn sh-btn--primary" @click="openModal()">
          <i class="fa-solid fa-plus"></i> Buat Campaign Donasi
        </button>
      </div>

      <!-- TAB 1: Campaign Saya -->
      <section v-if="tab === 'campaigns'">
        <div v-if="campaigns.length === 0" class="sh-empty">
          <i class="fa-solid fa-hand-holding-heart"></i>
          Belum ada campaign donasi. Klik <strong>Buat Campaign Donasi</strong> untuk menggalang bantuan.
        </div>

        <div v-else class="sh-grid">
          <article v-for="camp in campaigns" :key="camp.id_donasi" class="sh-card">
            <div class="sh-card__media">
              <img :src="camp.image || fallbackCat" :alt="camp.headline" @error="onImgErr" />
            </div>
            <div class="sh-card__body">
              <h3 class="sh-card__title">{{ camp.headline }}</h3>
              <p class="sh-card__meta" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">
                {{ camp.deskripsi }}
              </p>
              <div>
                <div class="sh-progress">
                  <div class="sh-progress__fill" :style="{ width: camp.progress + '%' }"></div>
                </div>
                <div style="display:flex;justify-content:space-between;font-size:12.5px;" class="tabular-nums">
                  <strong style="color:var(--accent-secondary);">{{ formatRupiah(camp.terkumpul) }}</strong>
                  <span style="color:var(--ink-muted);">Target {{ formatRupiah(camp.target_donasi) }}</span>
                </div>
              </div>
              <div class="sh-card__actions">
                <button type="button" class="sh-btn sh-btn--outline sh-btn--sm" @click="openModal(camp)">
                  <i class="fa-solid fa-pen"></i> Edit
                </button>
                <button type="button" class="sh-btn sh-btn--danger sh-btn--sm" @click="removeCampaign(camp)">
                  <i class="fa-solid fa-trash"></i> Hapus
                </button>
              </div>
            </div>
          </article>
        </div>
      </section>

      <!-- TAB 2: Riwayat Donasi Masuk -->
      <section v-else>
        <div v-if="donations.length === 0" class="sh-empty">
          <i class="fa-regular fa-credit-card"></i>
          Belum ada donasi masuk untuk campaign shelter Anda.
        </div>

        <div v-else class="sh-table-wrap">
          <table class="sh-table">
            <thead>
              <tr>
                <th>Campaign</th>
                <th>Donatur</th>
                <th>Nominal</th>
                <th>Metode</th>
                <th>Status</th>
                <th>Tanggal</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="d in donations" :key="d.id_pembayaran">
                <td><strong>{{ d.donasi?.headline || '-' }}</strong></td>
                <td>{{ d.nama_donatur || 'Anonim' }}</td>
                <td class="tabular-nums" style="font-weight:700;color:var(--accent-secondary);">
                  {{ formatRupiah(d.nominal) }}
                </td>
                <td>{{ d.metode?.metode_pembayaran || '-' }}</td>
                <td><span class="am-pill am-pill--info">{{ d.status }}</span></td>
                <td>{{ new Date(d.created_at).toLocaleDateString('id-ID', { dateStyle: 'medium' }) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </template>
  </main>

  <!-- Modal Tambah/Edit Campaign -->
  <div v-if="showModal" class="modal-overlay" @click.self="showModal = false">
    <div class="modal-content" style="max-width:560px;">
      <div class="modal-header">
        <h3>{{ form.id_donasi ? 'Edit Campaign Donasi' : 'Buat Campaign Donasi' }}</h3>
        <button type="button" class="modal-close" @click="showModal = false">&times;</button>
      </div>
      <form @submit.prevent="saveCampaign" class="modal-body">
        <div class="sh-form-grid">
          <label class="sh-field sh-field--full">
            <span>Judul Campaign</span>
            <input v-model="form.headline" required placeholder="Contoh: Bantu Pakan & Obat Kucing Jalanan" />
          </label>
          <label class="sh-field sh-field--full">
            <span>Target Donasi (Rp)</span>
            <input v-model.number="form.target_donasi" type="number" min="10000" required />
          </label>
          <label class="sh-field sh-field--full">
            <span>Foto Cover (JPG/PNG/WEBP, maks 5MB)</span>
            <input type="file" accept="image/*" @change="onFileChange" />
          </label>
          <label class="sh-field sh-field--full">
            <span>Deskripsi Campaign</span>
            <textarea v-model="form.deskripsi" rows="4" required placeholder="Jelaskan kebutuhan dan rencana penggunaan dana..."></textarea>
          </label>
        </div>
        <div class="form-actions" style="margin-top:16px;display:flex;justify-content:flex-end;gap:10px;">
          <button type="button" class="sh-btn sh-btn--outline" @click="showModal = false">Batal</button>
          <button type="submit" class="sh-btn sh-btn--primary" :disabled="saving">
            {{ saving ? 'Menyimpan...' : 'Simpan Campaign' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { formatRupiah } from '@/services/donasiService'
import { uploadImage } from '@/services/storageService'
import {
  getShelterCampaigns,
  createShelterCampaign,
  updateShelterCampaign,
  deleteShelterCampaign,
  getShelterIncomingDonations,
} from '@/services/shelterService'
import fallbackCat from '@/assets/images/kucing.svg'

const auth = useAuthStore()
const tab = ref('campaigns')
const campaigns = ref([])
const donations = ref([])
const loading = ref(true)
const error = ref('')
const showModal = ref(false)
const saving = ref(false)
const selectedFile = ref(null)
const form = ref({ id_donasi: null, headline: '', deskripsi: '', target_donasi: 1000000, foto_donasi: '' })

function onImgErr(e) {
  e.target.src = fallbackCat
}

async function load() {
  const shelterId = auth.shelterInfo?.id_shelter
  if (!shelterId) return (loading.value = false)
  try {
    ;[campaigns.value, donations.value] = await Promise.all([
      getShelterCampaigns(shelterId),
      getShelterIncomingDonations(shelterId),
    ])
  } catch (err) {
    error.value = 'Gagal memuat data donasi: ' + err.message
  } finally {
    loading.value = false
  }
}

onMounted(load)

function openModal(camp = null) {
  selectedFile.value = null
  if (camp) {
    form.value = {
      id_donasi: camp.id_donasi,
      headline: camp.headline,
      deskripsi: camp.deskripsi,
      target_donasi: camp.target_donasi,
      foto_donasi: camp.foto_donasi,
    }
  } else {
    form.value = { id_donasi: null, headline: '', deskripsi: '', target_donasi: 1000000, foto_donasi: '' }
  }
  showModal.value = true
}

function onFileChange(e) {
  selectedFile.value = e.target.files?.[0] || null
}

async function saveCampaign() {
  const shelterId = auth.shelterInfo?.id_shelter
  if (!shelterId) return
  saving.value = true
  try {
    let foto = form.value.foto_donasi || '/image/donasi/Rectangle 23853.png'
    if (selectedFile.value) {
      foto = await uploadImage(selectedFile.value, 'donasi')
    }
    const payload = {
      id_shelter: shelterId,
      headline: form.value.headline.trim(),
      deskripsi: form.value.deskripsi.trim(),
      target_donasi: form.value.target_donasi,
      foto_donasi: foto,
    }
    if (form.value.id_donasi) {
      await updateShelterCampaign(form.value.id_donasi, payload)
    } else {
      await createShelterCampaign(payload)
    }
    showModal.value = false
    await load()
  } catch (err) {
    alert('Gagal menyimpan campaign: ' + err.message)
  } finally {
    saving.value = false
  }
}

async function removeCampaign(camp) {
  if (!confirm(`Hapus campaign "${camp.headline}"?`)) return
  try {
    await deleteShelterCampaign(camp.id_donasi)
    await load()
  } catch (err) {
    alert('Gagal menghapus campaign: ' + err.message)
  }
}
</script>
