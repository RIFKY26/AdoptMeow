<template>
    <main>
      <div class="main-header">
        <h1>Rawat Kucing</h1>
        <span class="breadcrumb">RAWAT KUCING / RAWAT KUCING</span>
      </div>

    <p v-if="loading" class="state-msg"><i class="fa-solid fa-spinner fa-spin"></i> Memuat...</p>
    <p v-if="error" class="state-msg error">{{ error }}</p>

  
      <div class="cat-toolbar">
      <p v-if="!loading && !allCatsData.length">Belum ada kucing. Tambahkan kucing pertama Anda.</p>
      <button type="button" class="btn-submit" @click="showCatForm = !showCatForm">{{ showCatForm ? 'Batal' : '+ Tambah Kucing' }}</button>
      <form v-if="showCatForm" class="cat-form" @submit.prevent="saveCat">
        <input v-model="newCat.nama" placeholder="Nama kucing" maxlength="100" required />
        <select v-model="newCat.ras" required><option :value="null" disabled>Ras</option><option v-for="o in options.breeds" :key="o.id" :value="o.id">{{ o.label }}</option></select>
        <select v-model="newCat.kelamin" required><option :value="null" disabled>Jenis kelamin</option><option v-for="o in options.genders" :key="o.id" :value="o.id">{{ o.label }}</option></select>
        <select v-model="newCat.kondisi" required><option :value="null" disabled>Kondisi</option><option v-for="o in options.conditions" :key="o.id" :value="o.id">{{ o.label }}</option></select>
        <input v-model.number="newCat.usia" type="number" min="0" max="40" aria-label="Usia (tahun)" required />
        <button type="submit" class="btn-submit">Simpan</button>
      </form>
    </div>

    <div class="care-dashboard-grid">
        <div class="left-column">
          <div class="cat-identity-card">
            <div class="card-content">
              <div class="cat-details">
                <div class="cat-identity-box"> 
                  <div class="cat-name">
                    <button @click="prevCat" class="cat-nav-btn"><i class="fa-solid fa-chevron-left"></i></button>
                    <h2>{{ currentCat.name }}</h2>
                    <button @click="nextCat" class="cat-nav-btn"><i class="fa-solid fa-chevron-right"></i></button>
                    <span class="tag friendly">{{ currentCat.tag }}</span>
                  </div>
                  <div class="cat-info">
                    <span><i :class="currentCat.genderIcon"></i> {{ currentCat.gender }}</span>
                    <span><i class="fa-solid fa-paw"></i> {{ currentCat.breed }}</span>
                    <span><i class="fa-solid fa-calendar-days"></i> {{ currentCat.age }}</span>
                  </div>
                </div>
              </div>
              <img :src="currentCat.image" alt="Ilustrasi Kucing">
            </div>
          </div>
  
          <div id="reminder-container" class="reminder-card">
            <div class="card-header">
              <h3>Pengingat Merawat Kucing</h3>
              <button @click="openModal()" id="addReminderBtn" class="btn-icon">+</button>
            </div>
            <div id="reminder-list">
              <div v-for="reminder in currentCat.reminders" :key="reminder.id" class="reminder-item">
                <div class="reminder-info">
                  <span>{{ reminder.title }}</span>
                  <p>{{ reminder.frequency }} - {{ reminder.time }}</p>
                </div>
                <div class="reminder-actions">
                  <label class="switch">
                    <input type="checkbox" v-model="reminder.checked" class="reminder-toggle" @change="toggleReminder(reminder)">
                    <span class="slider"></span>
                  </label>
                  <button @click="openModal(reminder)" class="edit-btn"><i class="fa-solid fa-pen"></i></button>
                  <button @click="deleteReminder(reminder.id)" class="delete-btn"><i class="fa-solid fa-trash"></i></button>
                </div>
              </div>
            </div>
          </div>
        </div> 
        
        <div class="right-column">
          <div class="activity-card">
            <div class="card-header">
              <h3>Aktivitas Kucingmu</h3>
              <button @click="openActivityModal()" class="btn-icon">+</button>
            </div>
            <p class="date-label">{{ today }}</p>
            <div class="activity-list">
              <div v-for="activity in currentCat.activities" :key="activity.id" class="activity-item">
                <div class="activity-details">
                  <div class="activity-date-box">
                    <span>{{ activity.day }}</span>{{ activity.month }}
                  </div>
                  <div class="activity-info">
                    <h4>{{ activity.title }}</h4>
                    <p>{{ activity.details }}, {{ activity.time }}</p>
                  </div>
                </div>
                <button @click="toggleAlarm(activity)" :class="['alarm-toggle', { active: activity.alarm }]">
                  <i class="fa-solid fa-bell"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      <section v-if="guides.length" class="guide-list">
      <h3>Panduan Rawat Kucing</h3>
      <article v-for="g in guides" :key="g.id"><h4>{{ g.judul }}</h4><p>{{ g.isi }}</p></article>
    </section>
  </main>
  
    <!-- Modal untuk Pengingat -->
    <div v-if="isModalOpen" id="reminderModal" class="modal-overlay" @click.self="closeModal">
      <div class="modal-content">
        <div class="modal-header">
          <h3 id="modalTitle">{{ modalTitle }}</h3>
          <button @click="closeModal" id="modalCloseBtn" class="modal-close">&times;</button>
        </div>
        <form @submit.prevent="saveReminder" id="reminderForm" class="modal-body">
          <input type="hidden" v-model="editableReminder.id">
          <div class="form-group">
            <label for="reminderTitle">Nama Pengingat</label>
            <input type="text" id="reminderTitle" v-model="editableReminder.title" placeholder="Contoh: Memberi makan pagi" required>
          </div>
          <div class="form-group">
            <label for="reminderTime">Waktu</label>
            <input type="time" id="reminderTime" v-model="editableReminder.time" required>
          </div>
          <div class="form-group">
            <label for="reminderFrequency">Frekuensi</label>
            <select id="reminderFrequency" v-model="editableReminder.frequency">
              <option value="harian">Harian</option>
              <option value="mingguan">Mingguan</option>
            </select>
          </div>
          <div class="form-actions">
            <button type="submit" id="saveReminderBtn" class="btn-submit">Simpan</button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal untuk Aktivitas -->
    <div v-if="isActivityModalOpen" class="modal-overlay" @click.self="closeActivityModal">
      <div class="modal-content">
        <div class="modal-header">
          <h3>{{ activityModalTitle }}</h3>
          <button @click="closeActivityModal" class="modal-close">&times;</button>
        </div>
        <form @submit.prevent="saveActivity" class="modal-body">
          <input type="hidden" v-model="editableActivity.id">
          <div class="form-group">
            <label for="activityTitle">Judul Aktivitas</label>
            <input type="text" id="activityTitle" v-model="editableActivity.title" placeholder="Contoh: Kontrol Dokter" required>
          </div>
          <div class="form-group">
            <label for="activityDetails">Detail Aktivitas</label>
            <input type="text" id="activityDetails" v-model="editableActivity.details" placeholder="Contoh: Cek kesehatan rutin" required>
          </div>
          <div class="form-group">
            <label for="activityDate">Tanggal</label>
            <input type="date" id="activityDate" v-model="editableActivity.date" required>
          </div>
          <div class="form-group">
            <label for="activityTime">Waktu</label>
            <input type="time" id="activityTime" v-model="editableActivity.timeInput" required>
          </div>
          <div class="form-group">
            <label>
              <input type="checkbox" v-model="editableActivity.alarm">
              Aktifkan Pengingat
            </label>
          </div>
          <div class="form-actions">
            <button type="submit" class="btn-submit">Simpan</button>
          </div>
        </form>
      </div>
    </div>
  </template>
  
  <script setup>
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import * as rawat from '@/services/rawatService'
import { getOptions } from '@/services/kucingService'

const auth = useAuthStore()
const currentCatIndex = ref(0)
const allCatsData = ref([])
const options = ref({ breeds: [], genders: [], conditions: [] })
const guides = ref([])
const loading = ref(true)
const error = ref('')
const isModalOpen = ref(false)
const modalTitle = ref('')
const editableReminder = ref({})
const isActivityModalOpen = ref(false)
const activityModalTitle = ref('')
const editableActivity = ref({})
const newCat = ref({ nama: '', ras: null, kelamin: null, kondisi: null, usia: 1 })
const showCatForm = ref(false)
const today = new Date().toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })

async function load() {
  try {
    allCatsData.value = await rawat.getMyCats(auth.user.id)
    error.value = ''
  } catch (err) {
    error.value = 'Gagal memuat data kucing: ' + err.message
  } finally {
    loading.value = false
  }
}
onMounted(async () => {
  await load()
  try {
    ;[options.value, guides.value] = await Promise.all([getOptions(), rawat.getGuides()])
  } catch (err) {
    error.value = err.message
  }
})

const currentCat = computed(() => {
  const cat = allCatsData.value[currentCatIndex.value]
  if (!cat) return {}
  return { ...cat, genderIcon: cat.gender === 'Jantan' ? 'fa-solid fa-mars' : 'fa-solid fa-venus' }
})

function move(step) {
  const n = allCatsData.value.length
  if (n) currentCatIndex.value = (currentCatIndex.value + step + n) % n
}
const nextCat = () => move(1)
const prevCat = () => move(-1)

// Jalankan perubahan lalu muat ulang agar tampilan sama dengan database
async function run(action) {
  try {
    await action()
  } catch (err) {
    alert('Gagal menyimpan: ' + err.message)
  }
  await load()
}

async function saveCat() {
  const c = newCat.value
  await run(() =>
    rawat.addCat({ nama_kucing: c.nama.trim(), id_jenis_kucing: c.ras, id_jenis_kelamin: c.kelamin, id_kondisi_kucing: c.kondisi, usia: c.usia }),
  )
  showCatForm.value = false
  newCat.value = { nama: '', ras: null, kelamin: null, kondisi: null, usia: 1 }
}

function openModal(reminder = null) {
  if (!currentCat.value.id) return alert('Tambahkan kucing terlebih dahulu.')
  modalTitle.value = reminder ? 'Edit Pengingat' : 'Tambah Pengingat Baru'
  editableReminder.value = reminder ? { ...reminder } : { title: '', time: '08:00', frequency: 'harian', checked: false }
  isModalOpen.value = true
}
function closeModal() {
  isModalOpen.value = false
}
async function saveReminder() {
  await run(() => rawat.saveReminder(currentCat.value.id, editableReminder.value))
  closeModal()
}
const toggleReminder = (r) => run(() => rawat.saveReminder(currentCat.value.id, r))
const deleteReminder = (id) => run(() => rawat.deleteReminder(id))

function openActivityModal(activity = null) {
  if (!currentCat.value.id) return alert('Tambahkan kucing terlebih dahulu.')
  activityModalTitle.value = activity ? 'Edit Aktivitas' : 'Tambah Aktivitas Baru'
  editableActivity.value = activity
    ? { ...activity, timeInput: activity.time.replace('Pukul ', '') }
    : { title: '', details: '', date: new Date().toLocaleDateString('en-CA'), timeInput: '10:00', alarm: false }
  isActivityModalOpen.value = true
}
function closeActivityModal() {
  isActivityModalOpen.value = false
}
async function saveActivity() {
  await run(() => rawat.saveActivity(currentCat.value.id, editableActivity.value))
  closeActivityModal()
}
const toggleAlarm = (a) => run(() => rawat.setAlarm(a.id, !a.alarm))
</script>

  
  <style scoped>
    /* Kosongkan, karena semua style sudah ada di main.css */
    @import '@/assets/css/pages/rawat.css';
  </style>