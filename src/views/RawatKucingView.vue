<template>
  <main class="rawat-page">
    <div class="main-header">
      <h1>Rawat Kucing</h1>
      <span class="breadcrumb">RAWAT KUCING / DAFTAR KUCING</span>
    </div>

    <p v-if="loading" class="state-msg"><i class="fa-solid fa-spinner fa-spin"></i> Memuat data kucing...</p>
    <p v-if="error" class="state-msg error">{{ error }}</p>

    <template v-if="!loading">
      <!-- Toolbar tambah kucing -->
      <div class="rawat-toolbar" v-if="allCatsData.length > 0 || showCatForm">
        <button type="button" class="rw-btn rw-btn--primary" @click="showCatForm = !showCatForm">
          <i :class="showCatForm ? 'fa-solid fa-xmark' : 'fa-solid fa-plus'"></i>
          {{ showCatForm ? 'Batal' : 'Tambah Kucing' }}
        </button>
      </div>

      <form v-if="showCatForm" class="rawat-add-form" @submit.prevent="saveCat">
        <div class="rawat-form-grid">
          <label class="rw-field">
            <span>Nama Kucing</span>
            <input v-model="newCat.nama" placeholder="Contoh: Mochi" maxlength="100" required />
          </label>
          <label class="rw-field">
            <span>Ras</span>
            <select v-model="newCat.ras" required>
              <option :value="null" disabled>Pilih ras</option>
              <option v-for="o in options.breeds" :key="o.id" :value="o.id">{{ o.label }}</option>
            </select>
          </label>
          <label class="rw-field">
            <span>Jenis Kelamin</span>
            <select v-model="newCat.kelamin" required>
              <option :value="null" disabled>Pilih gender</option>
              <option v-for="o in options.genders" :key="o.id" :value="o.id">{{ o.label }}</option>
            </select>
          </label>
          <label class="rw-field">
            <span>Kondisi</span>
            <select v-model="newCat.kondisi" required>
              <option :value="null" disabled>Pilih kondisi</option>
              <option v-for="o in options.conditions" :key="o.id" :value="o.id">{{ o.label }}</option>
            </select>
          </label>
          <label class="rw-field">
            <span>Usia (tahun)</span>
            <input v-model.number="newCat.usia" type="number" min="0" max="40" required />
          </label>
        </div>
        <div class="rawat-form-actions">
          <button type="button" class="rw-btn rw-btn--outline" @click="showCatForm = false">Batal</button>
          <button type="submit" class="rw-btn rw-btn--primary">Simpan Kucing</button>
        </div>
      </form>

      <!-- Empty State Editorial ketika belum punya kucing -->
      <section v-if="allCatsData.length === 0" class="rawat-empty-card">
        <div class="rawat-empty-illustration" aria-hidden="true">
          <svg viewBox="0 0 180 140" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="90" cy="116" rx="58" ry="12" fill="#EAE3D8" />
            <path d="M52 54L62 24L80 44H100L118 24L128 54C135 66 136 86 128 100C120 112 106 116 90 116C74 116 60 112 52 100C44 86 45 66 52 54Z" fill="#FCECE4" stroke="#E06D3B" stroke-width="3" stroke-linejoin="round" />
            <path d="M63 34L68 48L56 46L63 34Z" fill="#E06D3B" opacity="0.28" />
            <path d="M117 34L124 46L112 48L117 34Z" fill="#E06D3B" opacity="0.28" />
            <circle cx="74" cy="70" r="4.5" fill="#1F2421" />
            <circle cx="106" cy="70" r="4.5" fill="#1F2421" />
            <path d="M86 78L90 83L94 78H86Z" fill="#E06D3B" />
            <path d="M82 86C85 90 88 90 90 87C92 90 95 90 98 86" stroke="#1F2421" stroke-width="2.5" stroke-linecap="round" />
            <path d="M54 76H66M52 83H65M114 76H126M115 83H128" stroke="#5D6560" stroke-width="2" stroke-linecap="round" />
          </svg>
        </div>
        <h2>Belum ada kucing yang dirawat</h2>
        <p>
          Tambahkan kucing peliharaan pertamamu untuk mencatat jadwal makan, vaksinasi, dan pengingat harian, atau jelajahi katalog kucing yang siap diadopsi.
        </p>
        <div class="rawat-empty-actions">
          <button type="button" class="rw-btn rw-btn--primary" @click="showCatForm = true">
            <i class="fa-solid fa-plus"></i> Tambah Kucing
          </button>
          <router-link to="/adopsi" class="rw-btn rw-btn--outline">
            <i class="fa-solid fa-paw"></i> Jelajahi Adopsi
          </router-link>
        </div>
      </section>

      <!-- Dashboard ketika user sudah punya kucing -->
      <div v-else class="rawat-grid">
        <div class="rawat-col-main">
          <!-- Identity Card -->
          <div class="rawat-identity-card">
            <div class="rawat-identity-info">
              <div class="rawat-identity-top">
                <div class="rawat-cat-switcher">
                  <button
                    v-if="allCatsData.length > 1"
                    type="button"
                    class="rawat-nav-btn"
                    aria-label="Kucing sebelumnya"
                    @click="prevCat"
                  >
                    <i class="fa-solid fa-chevron-left"></i>
                  </button>
                  <h2>{{ currentCat.name }}</h2>
                  <button
                    v-if="allCatsData.length > 1"
                    type="button"
                    class="rawat-nav-btn"
                    aria-label="Kucing berikutnya"
                    @click="nextCat"
                  >
                    <i class="fa-solid fa-chevron-right"></i>
                  </button>
                </div>
                <span v-if="currentCat.tag" class="am-pill am-pill--success">{{ currentCat.tag }}</span>
              </div>

              <div class="rawat-cat-chips">
                <span><i :class="currentCat.genderIcon"></i> {{ currentCat.gender || '-' }}</span>
                <span><i class="fa-solid fa-paw"></i> {{ currentCat.breed || '-' }}</span>
                <span><i class="fa-solid fa-calendar-days"></i> {{ currentCat.age || '-' }}</span>
              </div>
              <small v-if="allCatsData.length > 1" class="rawat-cat-counter tabular-nums">
                Kucing {{ currentCatIndex + 1 }} dari {{ allCatsData.length }}
              </small>
            </div>

            <div class="rawat-identity-media">
              <img
                :src="catImageSrc"
                :alt="`Foto ${currentCat.name}`"
                @error="imgFailed = true"
              />
            </div>
          </div>

          <!-- Pengingat -->
          <div class="rawat-panel">
            <div class="rawat-panel-head">
              <h3><i class="fa-solid fa-bell"></i> Pengingat Merawat Kucing</h3>
              <button
                type="button"
                class="rawat-plus-btn"
                title="Tambah pengingat"
                @click="openModal()"
              >
                <i class="fa-solid fa-plus"></i>
              </button>
            </div>

            <div v-if="!currentCat.reminders || currentCat.reminders.length === 0" class="rawat-panel-empty">
              <i class="fa-regular fa-clock"></i>
              <p>Belum ada pengingat untuk {{ currentCat.name }}.</p>
            </div>

            <div v-else class="rawat-reminder-list">
              <div v-for="reminder in currentCat.reminders" :key="reminder.id" class="rawat-reminder-item">
                <div class="rawat-reminder-copy">
                  <strong>{{ reminder.title }}</strong>
                  <span class="tabular-nums">{{ reminder.frequency }} &bull; {{ reminder.time }}</span>
                </div>
                <div class="rawat-reminder-actions">
                  <label class="switch">
                    <input
                      type="checkbox"
                      v-model="reminder.checked"
                      @change="toggleReminder(reminder)"
                    />
                    <span class="slider"></span>
                  </label>
                  <button type="button" class="rw-icon-btn" @click="openModal(reminder)" title="Edit">
                    <i class="fa-solid fa-pen"></i>
                  </button>
                  <button type="button" class="rw-icon-btn rw-icon-btn--danger" @click="deleteReminder(reminder.id)" title="Hapus">
                    <i class="fa-solid fa-trash"></i>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Aktivitas -->
        <div class="rawat-col-side">
          <div class="rawat-panel">
            <div class="rawat-panel-head">
              <div>
                <h3><i class="fa-solid fa-calendar-check"></i> Aktivitas Kucingmu</h3>
                <span class="rawat-date-sub">{{ today }}</span>
              </div>
              <button
                type="button"
                class="rawat-plus-btn"
                title="Tambah aktivitas"
                @click="openActivityModal()"
              >
                <i class="fa-solid fa-plus"></i>
              </button>
            </div>

            <div v-if="!currentCat.activities || currentCat.activities.length === 0" class="rawat-panel-empty">
              <i class="fa-regular fa-calendar"></i>
              <p>Belum ada jadwal aktivitas untuk {{ currentCat.name }}.</p>
            </div>

            <div v-else class="rawat-activity-list">
              <div v-for="activity in currentCat.activities" :key="activity.id" class="rawat-activity-item">
                <div class="rawat-date-badge tabular-nums">
                  <strong>{{ activity.day }}</strong>
                  <span>{{ activity.month }}</span>
                </div>
                <div class="rawat-activity-copy">
                  <h4>{{ activity.title }}</h4>
                  <p>{{ activity.details }}, {{ activity.time }}</p>
                </div>
                <button
                  type="button"
                  @click="toggleAlarm(activity)"
                  :class="['rw-icon-btn', { 'is-alarm-on': activity.alarm }]"
                  title="Toggle alarm"
                >
                  <i class="fa-solid fa-bell"></i>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Panduan Rawat Kucing (3 Kartu Modern) -->
      <section v-if="guides.length" class="rawat-guides">
        <div class="rawat-guides-head">
          <h2>Panduan Rawat Kucing</h2>
          <p>Ringkasan perawatan dasar agar kucing selalu sehat dan nyaman di rumah.</p>
        </div>
        <div class="rawat-guides-grid">
          <article v-for="(g, i) in guides" :key="g.id" class="rawat-guide-card">
            <span class="rawat-guide-icon">
              <i :class="guideIcon(g.judul, i)"></i>
            </span>
            <h3>{{ g.judul }}</h3>
            <p>{{ g.isi }}</p>
          </article>
        </div>
      </section>
    </template>
  </main>

  <!-- Modal Pengingat -->
  <div v-if="isModalOpen" class="modal-overlay" @click.self="closeModal">
    <div class="modal-content">
      <div class="modal-header">
        <h3>{{ modalTitle }}</h3>
        <button type="button" @click="closeModal" class="modal-close">&times;</button>
      </div>
      <form @submit.prevent="saveReminder" class="modal-body">
        <div class="form-group">
          <label for="reminderTitle">Nama Pengingat</label>
          <input id="reminderTitle" v-model="editableReminder.title" placeholder="Contoh: Memberi makan pagi" required />
        </div>
        <div class="form-group">
          <label for="reminderTime">Waktu</label>
          <input type="time" id="reminderTime" v-model="editableReminder.time" required />
        </div>
        <div class="form-group">
          <label for="reminderFrequency">Frekuensi</label>
          <select id="reminderFrequency" v-model="editableReminder.frequency">
            <option value="harian">Harian</option>
            <option value="mingguan">Mingguan</option>
          </select>
        </div>
        <div class="form-actions">
          <button type="submit" class="rw-btn rw-btn--primary">Simpan</button>
        </div>
      </form>
    </div>
  </div>

  <!-- Modal Aktivitas -->
  <div v-if="isActivityModalOpen" class="modal-overlay" @click.self="closeActivityModal">
    <div class="modal-content">
      <div class="modal-header">
        <h3>{{ activityModalTitle }}</h3>
        <button type="button" @click="closeActivityModal" class="modal-close">&times;</button>
      </div>
      <form @submit.prevent="saveActivity" class="modal-body">
        <div class="form-group">
          <label for="activityTitle">Judul Aktivitas</label>
          <input id="activityTitle" v-model="editableActivity.title" placeholder="Contoh: Kontrol Dokter" required />
        </div>
        <div class="form-group">
          <label for="activityDetails">Detail Aktivitas</label>
          <input id="activityDetails" v-model="editableActivity.details" placeholder="Contoh: Cek kesehatan rutin" required />
        </div>
        <div class="form-group">
          <label for="activityDate">Tanggal</label>
          <input type="date" id="activityDate" v-model="editableActivity.date" required />
        </div>
        <div class="form-group">
          <label for="activityTime">Waktu</label>
          <input type="time" id="activityTime" v-model="editableActivity.timeInput" required />
        </div>
        <div class="form-group">
          <label style="display:flex;align-items:center;gap:8px;">
            <input type="checkbox" v-model="editableActivity.alarm" />
            Aktifkan Pengingat
          </label>
        </div>
        <div class="form-actions">
          <button type="submit" class="rw-btn rw-btn--primary">Simpan</button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'
import * as rawat from '@/services/rawatService'
import { getOptions } from '@/services/kucingService'
import kucingSvg from '@/assets/images/kucing.svg'

const auth = useAuthStore()
const currentCatIndex = ref(0)
const allCatsData = ref([])
const options = ref({ breeds: [], genders: [], conditions: [] })
const guides = ref([])
const loading = ref(true)
const error = ref('')
const imgFailed = ref(false)
const isModalOpen = ref(false)
const modalTitle = ref('')
const editableReminder = ref({})
const isActivityModalOpen = ref(false)
const activityModalTitle = ref('')
const editableActivity = ref({})
const newCat = ref({ nama: '', ras: null, kelamin: null, kondisi: null, usia: 1 })
const showCatForm = ref(false)
const today = new Date().toLocaleDateString('id-ID', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

async function load() {
  try {
    allCatsData.value = await rawat.getMyCats(auth.user.id)
    if (currentCatIndex.value >= allCatsData.value.length) currentCatIndex.value = 0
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

const catImageSrc = computed(() => {
  if (imgFailed.value || !currentCat.value.image) return kucingSvg
  return currentCat.value.image
})

watch(currentCatIndex, () => {
  imgFailed.value = false
})

function guideIcon(title = '', idx = 0) {
  const t = title.toLowerCase()
  if (t.includes('makan') || t.includes('minum')) return 'fa-solid fa-bowl-food'
  if (t.includes('vaksin') || t.includes('dokter')) return 'fa-solid fa-syringe'
  if (t.includes('bersih') || t.includes('pasir')) return 'fa-solid fa-sparkles'
  return ['fa-solid fa-bowl-food', 'fa-solid fa-syringe', 'fa-solid fa-broom'][idx % 3]
}

function move(step) {
  const n = allCatsData.value.length
  if (n) currentCatIndex.value = (currentCatIndex.value + step + n) % n
}
const nextCat = () => move(1)
const prevCat = () => move(-1)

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
    rawat.addCat({
      nama_kucing: c.nama.trim(),
      id_jenis_kucing: c.ras,
      id_jenis_kelamin: c.kelamin,
      id_kondisi_kucing: c.kondisi,
      usia: c.usia,
    }),
  )
  showCatForm.value = false
  newCat.value = { nama: '', ras: null, kelamin: null, kondisi: null, usia: 1 }
}

function openModal(reminder = null) {
  if (!currentCat.value.id) return
  modalTitle.value = reminder ? 'Edit Pengingat' : 'Tambah Pengingat Baru'
  editableReminder.value = reminder
    ? { ...reminder }
    : { id: null, title: '', time: '07:00', frequency: 'harian', checked: true }
  isModalOpen.value = true
}

function closeModal() {
  isModalOpen.value = false
}

async function saveReminder() {
  await run(() => rawat.saveReminder(currentCat.value.id, editableReminder.value))
  closeModal()
}

async function toggleReminder(reminder) {
  await run(() => rawat.saveReminder(currentCat.value.id, reminder))
}

async function deleteReminder(id) {
  if (!confirm('Hapus pengingat ini?')) return
  await run(() => rawat.deleteReminder(id))
}

function openActivityModal() {
  if (!currentCat.value.id) return
  activityModalTitle.value = 'Tambah Aktivitas Baru'
  editableActivity.value = {
    id: null,
    title: '',
    details: '',
    date: new Date().toISOString().slice(0, 10),
    timeInput: '09:00',
    alarm: false,
  }
  isActivityModalOpen.value = true
}

function closeActivityModal() {
  isActivityModalOpen.value = false
}

async function saveActivity() {
  await run(() => rawat.saveActivity(currentCat.value.id, editableActivity.value))
  closeActivityModal()
}

async function toggleAlarm(activity) {
  await run(() => rawat.setAlarm(activity.id, !activity.alarm))
}
</script>
