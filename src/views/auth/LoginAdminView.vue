<template>
  <main class="login-container">
    <div class="left-panel" :style="{ '--bg-image': `url(${backgroundImage})` }">
      <img :src="kucingImage" alt="AdoptMeow Admin" class="cat-illustration" />
      <h2 class="tagline">Panel Pengelola &amp; Moderasi AdoptMeow</h2>
    </div>

    <div class="right-panel">
      <div class="login-form-wrapper">
        <span class="am-pill am-pill--warning" style="margin-bottom: 12px;">
          <i class="fa-solid fa-shield-halved"></i> Akses Pengelola
        </span>
        <h1>Login Admin</h1>
        <p class="subtitle">Kelola verifikasi dan peninjauan akun shelter AdoptMeow.</p>

        <p v-if="errorMsg" class="admin-login-error" role="alert">
          <i class="fa-solid fa-circle-exclamation"></i> {{ errorMsg }}
        </p>

        <form class="login-form" @submit.prevent="handleLogin">
          <div class="input-group">
            <i class="fa-solid fa-at icon"></i>
            <input
              v-model="email"
              type="email"
              placeholder="Email Admin"
              autocomplete="email"
              required
            />
          </div>

          <div class="input-group password-group">
            <i class="fa-solid fa-lock icon"></i>
            <input
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              placeholder="Kata Sandi"
              autocomplete="current-password"
              required
            />
            <i
              :class="showPassword ? 'fa-solid fa-eye-slash' : 'fa-solid fa-eye'"
              class="eye-icon"
              @click="showPassword = !showPassword"
            ></i>
          </div>

          <button type="submit" class="login-button" :disabled="isLoading">
            <span v-if="!isLoading">Masuk ke Panel Admin</span>
            <span v-else><i class="fa-solid fa-spinner fa-spin"></i> Memproses...</span>
          </button>
        </form>

        <p class="admin-login-note">
          <i class="fa-solid fa-lock"></i>
          Akses terbatas. Akun admin dikelola internal oleh pengelola AdoptMeow.
        </p>

        <div class="links-section">
          <router-link to="/pilih-login" class="forgot-password">
            <i class="fa-solid fa-arrow-left"></i> Kembali ke pilihan login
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
const errorMsg = ref('')

function friendlyError(message = '') {
  const m = message.toLowerCase()
  if (m.includes('invalid login credentials') || m.includes('invalid_credentials')) {
    return 'Email atau kata sandi salah. Silakan periksa kembali.'
  }
  if (m.includes('email not confirmed')) {
    return 'Email akun ini belum dikonfirmasi.'
  }
  return message || 'Gagal masuk. Silakan coba beberapa saat lagi.'
}

async function handleLogin() {
  errorMsg.value = ''
  if (!email.value.trim() || !password.value) {
    errorMsg.value = 'Harap isi email dan kata sandi.'
    return
  }

  isLoading.value = true
  try {
    await auth.login(email.value.trim(), password.value)
    await auth.refreshProfile()

    if (!auth.isAdmin) {
      await auth.logout()
      errorMsg.value =
        'Akun ini tidak memiliki akses admin. Silakan masuk melalui Login Adopter atau Login Shelter.'
      return
    }

    router.push('/admin')
  } catch (err) {
    errorMsg.value = friendlyError(err?.message)
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
.admin-login-error {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 12px 14px;
  margin-bottom: 16px;
  border-radius: var(--radius-md);
  background: var(--status-danger-bg);
  color: var(--status-danger-text);
  font-size: 13px;
  line-height: 1.5;
  font-weight: 600;
}

.admin-login-note {
  margin-top: 16px;
  font-size: 12.5px;
  color: var(--ink-muted);
  text-align: center;
  line-height: 1.5;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}
</style>
