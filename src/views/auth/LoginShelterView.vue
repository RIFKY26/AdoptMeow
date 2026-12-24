<template>
  <main class="login-container">
    <div class="left-panel" :style="{ '--bg-image': `url(${backgroundImage})` }">
      <img :src="kucingImage" alt="Kucing Lucu" class="cat-illustration" />
      <h2 class="tagline">Mulailah bergabung bersama komunitas Shelter</h2>
    </div>

    <div class="right-panel">
      <div class="login-form-wrapper">
        <h1>Selamat datang kembali,</h1>
        <p class="subtitle"><span class="action-text">Masuk sebagai Shelter</span> untuk melanjutkan</p>

        <form class="login-form" @submit.prevent="handleLogin">
          <div class="input-group">
            <i class="fa-solid fa-at icon"></i>
            <input v-model="email" type="email" placeholder="Email" required />
          </div>
          <div class="input-group password-group">
            <i class="fa-solid fa-lock icon"></i>
            <input v-model="password" :type="showPassword ? 'text' : 'password'" placeholder="Kata Sandi" required />
            <i
              :class="showPassword ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye'"
              class="eye-icon"
              @click="showPassword = !showPassword"
            ></i>
          </div>
          <div class="checkbox-group">
            <input type="checkbox" id="remember-me-shelter" />
            <label for="remember-me-shelter">Ingat Saya</label>
          </div>
          <button type="submit" class="login-button" :disabled="isLoading">
            <span v-if="!isLoading">Masuk</span>
            <span v-else><i class="fa-solid fa-spinner fa-spin"></i> Memproses...</span>
          </button>
        </form>

        <div class="links-section">
          <router-link to="/forgot-password-shelter" class="forgot-password">
            <i class="fa-solid fa-key icon"></i> Lupa Kata Sandi?
          </router-link>
          <p class="register-link">
            Belum punya akun shelter? <router-link to="/register-shelter">Daftar</router-link>
          </p>
          <router-link to="/auth" class="forgot-password">
            <i class="fa-solid fa-arrow-left"></i> Pilih peran masuk lain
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
const email = ref('')
const password = ref('')
const showPassword = ref(false)
const isLoading = ref(false)

async function handleLogin() {
  isLoading.value = true
  try {
    await auth.login(email.value, password.value)
    if (auth.isAdmin) {
      router.push('/admin')
      return
    }
    if (auth.isPendingShelter || auth.isRejectedShelter) {
      router.push('/shelter-menunggu')
      return
    }
    if (!auth.isVerifiedShelter) {
      await auth.logout()
      return alert('Akun ini belum memiliki pengajuan shelter atau belum terverifikasi sebagai shelter.')
    }
    router.push('/app/home')
  } catch (err) {
    alert('Gagal masuk: ' + err.message)
  } finally {
    isLoading.value = false
  }
}
</script>
