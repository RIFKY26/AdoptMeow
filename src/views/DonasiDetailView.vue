<template>
  <main>
    <div class="main-header">
      <h1>Donasi</h1>
      <span class="breadcrumb">DONASI / DETAIL DONASI</span>
    </div>

    <p v-if="loading" class="state-msg"><i class="fa-solid fa-spinner fa-spin"></i> Memuat...</p>
    <p v-if="error" class="state-msg error">{{ error }}</p>


    <div v-if="!loading && !error && !campaign" class="donation-detail-wrapper">
      <h2>Program Donasi Tidak Ditemukan</h2>
      <p>Mungkin link salah atau program sudah berakhir.</p>
    </div>

    <div v-else-if="campaign" class="donation-detail-wrapper">
      <div class="donation-detail-card">
        <img :src="campaign.image" alt="Gambar kampanye donasi" />
        <div class="donation-detail-body">
          <h2>{{ campaign.title }}</h2>
          <div class="shelter-info">
            <img :src="campaign.shelter.avatar" alt="Avatar Shelter" class="shelter-logo" />
            <div class="shelter-details">
              <span class="shelter-name">{{ campaign.shelter.name }}</span>
              <span class="shelter-location">
                <i class="fa-solid fa-map-marker-alt"></i>
                {{ campaign.shelter.location }}
              </span>
            </div>
          </div>
          <p>{{ campaign.description }}</p>

          <div class="donation-progress">
            <div class="progress-text">
              <span
                >Terkumpul <strong>{{ campaign.terkumpulFormatted }}</strong> dari
                <strong>{{ campaign.targetFormatted }}</strong></span
              >
            </div>
            <div class="progress-bar">
              <div class="progress-bar-fill" :style="{ width: campaign.progress + '%' }"></div>
            </div>
          </div>

          <RouterLink :to="'/pembayaran/' + campaign.id" class="btn-donate"> Berdonasi </RouterLink>
        </div>
      </div>

      <div class="donor-list">
        <h3>Informasi Donatur Dana</h3>
        <div id="donor-list-container">
          <p v-if="!campaign.donors.length">Belum ada donatur.</p>
          <div v-for="donor in campaign.donors" :key="donor.id" class="donor-item">
            <span class="am-avatar-initials" style="width:40px;height:40px;font-size:13px;">{{ donor.initials }}</span>
            <div class="donor-info">
              <div>
                <span class="name">{{ donor.name }}</span>
                <span class="time">{{ donor.time }}</span>
              </div>
              <p class="donation-text">
                Berdonasi sebesar <strong>{{ formatRupiah(donor.amount) }}</strong>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </main>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { getCampaign, getDonors, formatRupiah } from '@/services/donasiService'

const route = useRoute()
const campaign = ref(null)
const loading = ref(true)
const error = ref('')

onMounted(async () => {
  try {
    const id = Number(route.params.id)
    if (!Number.isInteger(id)) return
    const data = await getCampaign(id)
    if (!data) return
    const donors = (await getDonors(id)).map((d) => ({
      id: d.id,
      name: d.nama,
      amount: d.nominal,
      time: new Date(d.waktu).toLocaleDateString('id-ID', { dateStyle: 'medium' }),
      initials: (d.nama || 'AN').trim().slice(0, 2).toUpperCase(),
    }))
    campaign.value = { ...data, donors }
  } catch (err) {
    error.value = 'Gagal memuat program donasi: ' + err.message
  } finally {
    loading.value = false
  }
})
</script>


<style scoped>
@import '@/assets/css/pages/donasi.css';
</style>