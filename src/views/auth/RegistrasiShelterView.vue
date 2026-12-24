<template>
  <main class="login-container">
    <div class="left-panel" :style="{ '--bg-image': `url(${backgroundImage})` }">
      <img :src="kucingImage" alt="Kucing Lucu" class="cat-illustration" />
      <h2 class="tagline">Mulailah bergabung bersama komunitas Shelter</h2>
    </div>

    <div class="right-panel">
      <div class="login-form-wrapper" style="max-width: 500px;">
        <h1>Daftar Akun Shelter</h1>
        <p class="subtitle">
          <span class="action-text">Ajukan Shelter</span> &mdash; setelah email dikonfirmasi dan Anda masuk, unggah foto bukti tempat shelter.
        </p>

        <form @submit.prevent="handleRegister" class="login-form">
          <div class="input-group">
            <i class="fa-solid fa-house-chimney icon"></i>
            <input type="text" v-model="formData.name" placeholder="Nama Shelter" required maxlength="100" />
          </div>
          <div class="input-group">
            <i class="fa-solid fa-at icon"></i>
            <input type="email" v-model="formData.email" placeholder="Email" required />
          </div>
          <div class="input-group">
            <i class="fa-brands fa-whatsapp icon"></i>
            <input type="tel" v-model="formData.phone" placeholder="No. WhatsApp (contoh: 08123456789)" required maxlength="20" />
          </div>
          <div class="input-group">
            <i class="fa-solid fa-location-dot icon"></i>
            <input type="text" v-model="formData.lokasi" placeholder="Kota / Lokasi Shelter" required maxlength="200" />
          </div>
          <div class="input-group">
            <i class="fa-solid fa-link icon"></i>
            <input type="url" v-model="formData.link_sosmed" placeholder="Link Media Sosial / Google Maps (https://...)" maxlength="500" />
          </div>
          <div class="input-group" style="align-items: flex-start;">
            <i class="fa-solid fa-align-left icon" style="top: 15px;"></i>
            <textarea
              v-model="formData.bio"
              rows="2"
              placeholder="Deskripsi singkat kegiatan shelter"
              maxlength="1000"
              style="width:100%;padding:12px 16px 12px 42px;border:none;background:transparent;color:var(--ink-primary);font-size:14px;outline:none;resize:vertical;"
            ></textarea>
          </div>
          <div class="input-group password-group">
            <i class="fa-solid fa-lock icon"></i>
            <input
              :type="showPassword1 ? 'text' : 'password'"
              v-model="formData.password"
              placeholder="Kata Sandi (min. 8 karakter)"
              required
            />
            <i
              :class="showPassword1 ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye'"
              class="eye-icon"
              @click="showPassword1 = !showPassword1"
            ></i>
          </div>
          <div class="input-group password-group">
            <i class="fa-solid fa-lock icon"></i>
            <input
              :type="showPassword2 ? 'text' : 'password'"
              v-model="formData.confirmPassword"
              placeholder="Konfirmasi Kata Sandi"
              required
            />
            <i
              :class="showPassword2 ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye'"
              class="eye-icon"
              @click="showPassword2 = !showPassword2"
            ></i>
          </div>

          <button type="submit" class="login-button" :disabled="isLoading">
            <span v-if="!isLoading">Daftar &amp; Ajukan Shelter</span>
            <span v-else><i class="fa-solid fa-spinner fa-spin"></i> Memproses...</span>
          </button>
        </form>

        <div class="links-section">
          <p class="register-link">Sudah punya akun shelter? <router-link to="/login-shelter">Masuk</router-link></p>
          <p class="register-link">Bukan shelter? <router-link to="/register-user">Daftar sebagai Pecinta Kucing</router-link></p>
          <router-link to="/pilih-daftar" class="forgot-password">
            <i class="fa-solid fa-arrow-left"></i> Pilih peran daftar lain
          </router-link>
        </div>
      </div>
    </div>
  </main>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import '@/assets/css/auth.css'
import kucingImage from '@/assets/images/kucing.svg'
import backgroundImage from '@/assets/images/background.jpg'

const router = useRouter()
const auth = useAuthStore()

const formData = ref({
  email: '',
  phone: '',
  name: '',
  lokasi: '',
  link_sosmed: '',
  bio: '',
  password: '',
  confirmPassword: '',
})

const showPassword1 = ref(false)
const showPassword2 = ref(false)
const isLoading = ref(false)

async function handleRegister() {
  const f = formData.value
  if (!f.email || !f.phone || !f.name || !f.lokasi || !f.password || !f.confirmPassword) {
    return alert('Harap lengkapi semua field wajib.')
  }
  if (!/^[0-9+\- ]{8,20}$/.test(f.phone)) return alert('Nomor WhatsApp tidak valid.')
  if (f.link_sosmed && !/^https?:\/\//i.test(f.link_sosmed.trim())) {
    return alert('Link media sosial / Google Maps harus diawali https:// atau http://')
  }
  if (f.password.length < 8) return alert('Kata sandi minimal 8 karakter.')
  if (f.password !== f.confirmPassword) return alert('Kata sandi dan konfirmasi kata sandi tidak cocok.')

  isLoading.value = true
  try {
    const loggedIn = await auth.register(f, true)
    if (loggedIn) {
      alert('Akun shelter dibuat! Lanjutkan dengan mengunggah Foto Bukti Tempat Shelter di halaman berikutnya.')
      router.push('/shelter-menunggu')
    } else {
      alert(
        'Pengajuan shelter berhasil dibuat. Silakan konfirmasi email Anda terlebih dahulu, lalu login untuk mengunggah Foto Bukti Tempat Shelter & dokumen pendukung (opsional).',
      )
      router.push('/login-shelter')
    }
  } catch (err) {
    alert('Registrasi gagal: ' + err.message)
  } finally {
    isLoading.value = false
  }
}
</script>
