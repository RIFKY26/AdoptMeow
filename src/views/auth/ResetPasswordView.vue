<template>
  <main class="login-container">
    <div class="left-panel" :style="{ '--bg-image': `url(${backgroundImage})` }">
      <img :src="kucingImage" alt="Kucing Lucu" class="cat-illustration">
      <h2 class="tagline">Kata sandi baru</h2>
    </div>
    <div class="right-panel">
      <div class="login-form-wrapper">
        <h1>Atur Ulang Kata Sandi</h1>
        <p v-if="!auth.isLoggedIn" class="subtitle">Link tidak valid atau kedaluwarsa. Minta link baru dari halaman lupa kata sandi.</p>
        <form v-else class="login-form" @submit.prevent="save">
          <div class="input-group password-group">
            <i class="fa-solid fa-lock icon"></i>
            <input v-model="password" type="password" placeholder="Kata sandi baru" minlength="8" required>
          </div>
          <div class="input-group password-group">
            <i class="fa-solid fa-lock icon"></i>
            <input v-model="confirmPassword" type="password" placeholder="Konfirmasi kata sandi" required>
          </div>
          <button type="submit" class="login-button" :disabled="isLoading">{{ isLoading ? 'Menyimpan...' : 'Simpan' }}</button>
        </form>
        <div class="links-section">
          <router-link to="/forgot-password-user" class="forgot-password">Minta link baru</router-link>
        </div>
      </div>
    </div>
  </main>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { updateUser } from '@/services/authService'
import '@/assets/css/auth.css'
import kucingImage from '@/assets/images/kucing.svg'
import backgroundImage from '@/assets/images/background.jpg'

const router = useRouter()
const auth = useAuthStore()
const password = ref('')
const confirmPassword = ref('')
const isLoading = ref(false)

async function save() {
  if (password.value !== confirmPassword.value) return alert('Konfirmasi kata sandi tidak cocok')
  isLoading.value = true
  try {
    await updateUser({ password: password.value })
    alert('Kata sandi berhasil diganti.')
    router.push('/app/home')
  } catch (err) {
    alert('Gagal mengganti kata sandi: ' + err.message)
  } finally {
    isLoading.value = false
  }
}
</script>
