<template>
    <main>
      <div class="main-header">
        <h1>Pengisian Formulir Adopsi</h1>
        <span class="breadcrumb">ADOPSI / PENGISIAN FORMULIR</span>
      </div>

    <p v-if="loading" class="state-msg"><i class="fa-solid fa-spinner fa-spin"></i> Memuat...</p>
    <p v-if="error" class="state-msg error">{{ error }}</p>

  
      <div v-if="!loading && !error && !currentCat">
        <h2>Kucing Tidak Ditemukan</h2>
      </div>
  
      <div v-else-if="currentCat" class="adoption-container">
        <div class="cat-detail-card">
          <h4>Identitas Kucing</h4>
          <img :src="currentCat.image" alt="Foto Kucing" class="main-pic">
          <h3>{{ currentCat.name }}</h3>
          <div class="cat-info-tags">
            <span class="tag">
              <i :class="currentCat.tags.genderIcon"></i>
              <span>{{ currentCat.tags.gender }}</span>
            </span>
            <span class="tag">
              <i class="fa-solid fa-paw"></i>
              <span>{{ currentCat.tags.breed }}</span>
            </span>
            <span class="tag">
              <i class="fa-solid fa-heart-pulse"></i>
              <span>{{ currentCat.tags.health }}</span>
            </span>
          </div>
          <div class="shelter-info">
            <img :src="currentCat.shelter.avatar" alt="Avatar Shelter" class="shelter-logo" />
            <div class="shelter-details">
              <span class="shelter-name">{{ currentCat.shelter.name }}</span>
              <span class="shelter-location">
                <i class="fa-solid fa-map-marker-alt"></i>
                {{ currentCat.shelter.location }}
              </span>
            </div>
          </div>
          <p>{{ currentCat.description }}</p>
          <button @click="openChat" class="btn-contact">
            <i class="fa-solid fa-comments"></i> Hubungi Shelter
          </button>
        </div>
  
        <div class="adoption-form-card">
          <div class="form-tabs">
            <button :class="{ active: currentStep === 'informasi' }">Informasi</button>
            <button :class="{ active: currentStep === 'verifikasi' }">Verifikasi</button>
            <button :class="{ active: currentStep === 'adopsi' }">Adopsi</button>
          </div>
  
          <div class="form-content">
            <div v-if="currentStep === 'informasi'" class="form-step active">
              <h4>JELASKAN ALASAN ADOPSI KUCING INI</h4>
              <form @submit.prevent="submitForm">
                <div class="form-question">
                  <label>Apakah sebelumnya sudah pernah merawat kucing?</label>
                  <div class="radio-group">
                    <label><input type="radio" name="pernah-rawat" value="pernah" v-model="formData.pernahRawat" required> Pernah</label>
                    <label><input type="radio" name="pernah-rawat" value="belum" v-model="formData.pernahRawat"> Belum</label>
                  </div>
                </div>
                <div class="form-question">
                  <label>Penghasilan apakah cukup untuk merawat kucing?</label>
                  <div class="radio-group">
                    <label><input type="radio" name="cukup-uang" value="cukup" v-model="formData.cukupUang" required> Cukup</label>
                    <label><input type="radio" name="cukup-uang" value="tidak" v-model="formData.cukupUang"> Tidak</label>
                  </div>
                </div>
                <div class="form-question">
                  <label>Apakah ada waktu luang untuk merawat kucing?</label>
                  <div class="radio-group">
                    <label><input type="radio" name="ada-waktu" value="ada" v-model="formData.adaWaktu" required> Ada</label>
                    <label><input type="radio" name="ada-waktu" value="tidak" v-model="formData.adaWaktu"> Tidak</label>
                  </div>
                </div>
                <div class="form-question">
                  <label for="alasan-adopsi">Alasan untuk mengadopsi kucing ini?</label>
                  <textarea id="alasan-adopsi" v-model="formData.alasan" required></textarea>
                </div>
                <button type="submit" class="btn-submit" :disabled="isSaving">{{ isSaving ? 'Mengirim...' : 'Ajukan' }}</button>
              </form>
            </div>
  
            <div v-if="currentStep === 'verifikasi'" class="form-step active">
              <h4>SHELTER SEDANG MEMVERIFIKASI ANDA</h4>
              <ul class="verification-timeline">
                <li v-for="(stage, i) in STAGES" :key="stage" :class="{ completed: i < stageIndex, active: i === stageIndex }">{{ stage }}</li>
              </ul>
              <p>Status diperbarui setelah shelter memproses pengajuan Anda.</p>
            </div>
  
            <div v-if="currentStep === 'adopsi'" class="form-step active">
              <h4>SELAMAT ANDA BERHASIL MENGADOPSI KUCING INI</h4>
              <p>SELANJUTNYA SILAHKAN HUBUNGI SHELTER...</p>
              <img src="../assets/images/kucing.svg" alt="Kucing lucu" class="success-cat-img">
            </div>
          </div>
        </div>
      </div>
      
      <!-- Chat Window untuk komunikasi langsung dengan shelter -->
      <ChatWindow 
        :isOpen="isChatOpen"
        :shelterName="chatShelterName"
        :shelterAvatar="chatShelterAvatar"
        @close="closeChat"
      />
    </main>
  </template>
  
  <script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import ChatWindow from '../components/ChatWindow.vue'
import { useChat } from '../composables/useChat'
import { useAuthStore } from '@/stores/auth'
import { getCat } from '@/services/kucingService'
import { submitApplication, getMyApplication } from '@/services/adopsiService'

const STAGES = ['Menerima Formulir Adopsi', 'Meninjau Formulir Adopsi', 'Menyetujui Formulir Adopsi', 'Adopsi Disetujui']

const route = useRoute()
const auth = useAuthStore()
const { setSelectedChat } = useChat()
const currentStep = ref('informasi')
const isChatOpen = ref(false)
const currentCat = ref(null)
const status = ref('')
const loading = ref(true)
const error = ref('')
const isSaving = ref(false)
const formData = ref({ pernahRawat: null, cukupUang: null, adaWaktu: null, alasan: '' })

const chatShelterName = computed(() => currentCat.value?.shelter.name || '')
const chatShelterAvatar = computed(() => currentCat.value?.shelter.avatar || '')
const stageIndex = computed(() => STAGES.indexOf(status.value))

function showStatus(value) {
  status.value = value
  currentStep.value = value === 'Adopsi Disetujui' ? 'adopsi' : 'verifikasi'
}

onMounted(async () => {
  try {
    const id = Number(route.params.id)
    if (!Number.isInteger(id)) return
    const cat = await getCat(id)
    if (!cat) return
    currentCat.value = {
      ...cat,
      tags: { gender: cat.gender, genderIcon: cat.genderIcon, breed: cat.breed, health: cat.health },
    }
    const application = await getMyApplication(auth.user.id, id)
    if (application) showStatus(application.status)
  } catch (err) {
    error.value = 'Gagal memuat data: ' + err.message
  } finally {
    loading.value = false
  }
})

async function submitForm() {
  const f = formData.value
  if (!f.pernahRawat || !f.cukupUang || !f.adaWaktu || !f.alasan.trim()) {
    alert('Harap isi semua pertanyaan sebelum mengajukan.')
    return
  }
  if (isSaving.value) return
  isSaving.value = true
  try {
    await submitApplication(currentCat.value.id, f)
    showStatus(STAGES[0])
  } catch (err) {
    alert('Gagal mengajukan adopsi: ' + err.message)
  } finally {
    isSaving.value = false
  }
}

function openChat() {
  setSelectedChat(null, { name: chatShelterName.value, avatar: chatShelterAvatar.value })
  isChatOpen.value = true
}
function closeChat() {
  isChatOpen.value = false
}
</script>
  
  <style scoped>
    /* CSS untuk halaman ini sudah ada di main.css (global) */
  </style>