<template>
  <main class="pilihan-login-container">
    <div class="login-box" style="max-width: 580px;">
      <span class="am-pill am-pill--warning" style="margin-bottom: 18px;">
        <i class="fa-solid fa-clock"></i> Menunggu Verifikasi Admin
      </span>

      <h2 class="login-title">Akun Shelter Menunggu Verifikasi</h2>
      <p class="description" style="margin-bottom: 20px;">
        Pengajuan shelter
        <strong v-if="auth.shelterInfo?.nama_shelter">{{ auth.shelterInfo.nama_shelter }}</strong>
        telah kami terima. Fitur khusus shelter akan aktif setelah admin memverifikasi akun Anda.
      </p>

      <div class="pending-info-box">
        <p><i class="fa-solid fa-circle-info"></i> Status saat ini: <strong>Belum Diverifikasi</strong></p>
        <p>Email akun: <strong>{{ auth.user?.email || '-' }}</strong></p>
      </div>

      <p v-if="statusMsg" class="pending-feedback">{{ statusMsg }}</p>

      <div class="pending-actions">
        <button type="button" class="am-btn am-btn--primary" :disabled="checking" @click="recheckStatus">
          <i :class="checking ? 'fa-solid fa-spinner fa-spin' : 'fa-solid fa-rotate'"></i>
          {{ checking ? 'Memeriksa...' : 'Cek Ulang Status' }}
        </button>
        <button type="button" class="am-btn am-btn--outline" @click="handleLogout">
          <i class="fa-solid fa-right-from-bracket"></i> Keluar
        </button>
      </div>

      <div style="margin-top: 20px;">
        <router-link to="/app/home" class="pilihan-back-link" style="margin-bottom: 0;">
          Kembali ke Beranda Adopter <i class="fa-solid fa-arrow-right"></i>
        </router-link>
      </div>
    </div>
  </main>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import '@/assets/css/PilihanLogin.css'

const router = useRouter()
const auth = useAuthStore()
const checking = ref(false)
const statusMsg = ref('')

async function recheckStatus() {
  checking.value = true
  statusMsg.value = ''
  try {
    await auth.refreshProfile()
    if (auth.isVerifiedShelter) {
      router.push('/app/home')
      return
    }
    statusMsg.value = 'Akun shelter masih menunggu verifikasi admin. Silakan coba lagi nanti.'
  } finally {
    checking.value = false
  }
}

async function handleLogout() {
  await auth.logout()
  router.push('/')
}
</script>

<style scoped>
.pending-info-box {
  background: var(--bg-surface-alt);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-lg);
  padding: 16px 20px;
  text-align: left;
  font-size: 13.5px;
  color: var(--ink-secondary);
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 20px;
}

.pending-info-box strong {
  color: var(--ink-primary);
}

.pending-feedback {
  font-size: 13px;
  color: var(--accent-primary-hover);
  background: var(--accent-primary-soft);
  padding: 10px 14px;
  border-radius: var(--radius-md);
  margin-bottom: 16px;
}

.pending-actions {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 12px;
}
</style>
