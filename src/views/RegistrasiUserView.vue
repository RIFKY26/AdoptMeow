<template>
  <main class="login-container">
    <div class="left-panel" :style="{ '--bg-image': `url(${backgroundImage})` }">
      <img :src="kucingImage" alt="Kucing Lucu" class="cat-illustration">
      <h2 class="tagline">Mulailah bergabung sebagai pecinta kucing</h2>
    </div>

    <div class="right-panel">
      <div class="login-form-wrapper">
        <h1>Halo selamat datang!</h1>
        <p class="subtitle">
          <span class="action-text">Daftar</span>, dan bergabung bersama kami
        </p>

        <form @submit.prevent="handleRegister" class="login-form">
          <div class="input-group">
            <i class="fa-solid fa-at icon"></i>
            <input 
              type="email" 
              v-model="formData.email"
              placeholder="Email" 
              required 
            />
          </div>

          <div class="input-group">
            <i class="fa-solid fa-phone icon"></i>
            <input 
              type="tel" 
              v-model="formData.phone"
              placeholder="No Telepon" 
              required 
            />
          </div>

          <div class="input-group">
            <i class="fa-solid fa-user icon"></i>
            <input 
              type="text" 
              v-model="formData.name"
              placeholder="Nama" 
              required 
            />
          </div>

          <div class="input-group password-group">
            <i class="fa-solid fa-lock icon"></i>
            <input 
              :type="showPassword1 ? 'text' : 'password'" 
              v-model="formData.password"
              placeholder="Kata Sandi" 
              required 
            />
            <i 
              :class="showPassword1 ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye'"
              class="eye-icon" 
              @click="togglePassword1"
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
              @click="togglePassword2"
            ></i>
          </div>

          <div class="checkbox-group">
            <input type="checkbox" id="remember-me" v-model="formData.rememberMe" />
            <label for="remember-me">Ingat saya</label>
          </div>

          <button type="submit" class="login-button" :disabled="isLoading">
            <span v-if="!isLoading">Daftar</span>
            <span v-else>
              <i class="fa-solid fa-spinner fa-spin"></i> Memproses...
            </span>
          </button>
        </form>

        <div class="links-section">
          <p class="register-link">
            Sudah punya akun? <router-link to="/login-user">Masuk</router-link>
          </p>
          <p class="register-link">
            Mengelola shelter? <router-link to="/register-shelter">Daftar sebagai Shelter</router-link>
          </p>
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
  password: '',
  confirmPassword: '',
  rememberMe: false
})

const showPassword1 = ref(false)
const showPassword2 = ref(false)
const isLoading = ref(false)

function togglePassword1() {
  showPassword1.value = !showPassword1.value
}

function togglePassword2() {
  showPassword2.value = !showPassword2.value
}

async function handleRegister() {
  const f = formData.value
  if (!f.email || !f.phone || !f.name || !f.password || !f.confirmPassword) return alert('Harap lengkapi semua field')
  if (!/^[0-9+\- ]{8,20}$/.test(f.phone)) return alert('Nomor telepon tidak valid')
  if (f.password.length < 8) return alert('Kata sandi minimal 8 karakter')
  if (f.password !== f.confirmPassword) return alert('Kata sandi dan konfirmasi kata sandi tidak cocok')

  isLoading.value = true
  try {
    const loggedIn = await auth.register(f, false)
    alert(loggedIn ? 'Registrasi berhasil!' : 'Cek email Anda untuk konfirmasi, lalu masuk.')
    router.push(loggedIn ? '/app/home' : '/login-user')
  } catch (err) {
    alert('Registrasi gagal: ' + err.message)
  } finally {
    isLoading.value = false
  }
}
</script>
