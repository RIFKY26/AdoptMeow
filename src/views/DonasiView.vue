<template>
  <ShelterDonasi v-if="auth.isVerifiedShelter" />
  <main v-else>
    <div class="main-header">
      <h1>Donasi</h1>
      <span class="breadcrumb">DONASI / DONASI</span>
    </div>

    <p v-if="loading" class="state-msg"><i class="fa-solid fa-spinner fa-spin"></i> Memuat...</p>
    <p v-if="error" class="state-msg error">{{ error }}</p>


    <div class="donation-search-bar">
      <i class="fa-solid fa-search"></i>
      <input type="text" v-model="searchQuery" placeholder="Cari program donasi...">
    </div>

    <div class="donation-grid">
      <div v-for="program in filteredDonationData" :key="program.id" class="donation-card">
        <img :src="program.image" :alt="program.title">
        <div class="donation-card-body">
          <h3>{{ program.title }}</h3>
          <div class="shelter-info">
            <img :src="program.shelter.avatar" alt="Shelter avatar" class="shelter-logo">
            <div class="shelter-details">
              <span class="shelter-name">{{ program.shelter.name }}</span>
              <span class="shelter-location">
                <i class="fa-solid fa-map-marker-alt"></i>
                {{ program.shelter.location }}
              </span>
            </div>
          </div>
          <p>{{ program.description }}</p>

          <div class="donation-progress">
            <div class="progress-text">
              <span>Terkumpul <strong>{{ program.terkumpulFormatted }}</strong> dari <strong>{{ program.targetFormatted }}</strong></span>
            </div>
            <div class="progress-bar">
              <div class="progress-bar-fill" :style="{ width: program.progress + '%' }"></div>
            </div>
          </div>

          <RouterLink :to="'/donasi/' + program.id" class="btn-donate">Berdonasi</RouterLink>
        </div>
      </div>
    </div>
  </main>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import ShelterDonasi from '@/components/shelter/ShelterDonasi.vue'
import { getCampaigns } from '@/services/donasiService'

const auth = useAuthStore()

const searchQuery = ref('')
const donationData = ref([])
const loading = ref(true)
const error = ref('')

onMounted(async () => {
  try {
    donationData.value = await getCampaigns()
  } catch (err) {
    error.value = 'Gagal memuat program donasi: ' + err.message
  } finally {
    loading.value = false
  }
})

const filteredDonationData = computed(() => {
  const q = searchQuery.value.toLowerCase().trim()
  return donationData.value.filter((p) =>
    [p.title, p.shelter.name, p.shelter.location, p.description].some((t) => t.toLowerCase().includes(q)),
  )
})
</script>


<style scoped>
@import '@/assets/css/pages/donasi.css';
</style>