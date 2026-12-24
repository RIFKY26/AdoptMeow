<template>
  <main class="pilihan-login-container">
    <div class="login-box">
      <router-link to="/" class="pilihan-back-link">
        <i class="fa-solid fa-arrow-left"></i> Kembali ke Beranda
      </router-link>

      <img :src="kucingImage" alt="Ilustrasi Kucing AdoptMeow" class="cat-image" />
      <h2 class="login-title">Masuk ke AdoptMeow</h2>
      <p class="description">
        Pilih peran akun Anda untuk melanjutkan proses adopsi, donasi, pelaporan, atau pengelolaan shelter.
      </p>

      <div class="pilihan-roles-grid">
        <button
          type="button"
          class="role-select-card role-select-card--adopter"
          @click="goToUserLogin"
        >
          <span class="role-select-icon"><i class="fa-solid fa-paw"></i></span>
          <h3>Pecinta Kucing</h3>
          <p>Adopsi kucing, lapor kucing terlantar, berdonasi, dan atur jadwal rawat harian.</p>
          <span class="role-select-cta">
            Lanjutkan sebagai Adopter <i class="fa-solid fa-arrow-right"></i>
          </span>
        </button>

        <button
          type="button"
          class="role-select-card role-select-card--shelter"
          @click="goToShelterLogin"
        >
          <span class="role-select-icon"><i class="fa-solid fa-house-chimney"></i></span>
          <h3>Shelter / Komunitas</h3>
          <p>Kelola katalog adopsi, tinjau pengajuan, dan tindak lanjuti laporan kucing.</p>
          <span class="role-select-cta">
            Lanjutkan sebagai Shelter <i class="fa-solid fa-arrow-right"></i>
          </span>
        </button>
      </div>
      <button
        type="button"
        class="role-admin-banner"
        @click="router.push('/login-admin')"
      >
        <span class="role-admin-icon"><i class="fa-solid fa-shield-halved"></i></span>
        <span class="role-admin-copy">
          <strong>Masuk sebagai Admin</strong>
          <small>Panel verifikasi &amp; moderasi shelter AdoptMeow</small>
        </span>
        <span class="role-admin-arrow"><i class="fa-solid fa-arrow-right"></i></span>
      </button>

      <p style="margin-top: 24px; font-size: 14px; color: var(--ink-secondary);">
        Belum punya akun?
        <router-link to="/pilih-daftar" style="color: var(--accent-primary); font-weight: 700; text-decoration: none;">
          Daftar di sini
        </router-link>
      </p>
    </div>
  </main>
</template>

<script setup>
import { useRouter, useRoute } from 'vue-router'
import '@/assets/css/PilihanLogin.css'
import kucingImage from '@/assets/images/kucing.svg'

const router = useRouter()
const route = useRoute()

function goToUserLogin() {
  router.push({ path: '/login-user', query: route.query })
}

function goToShelterLogin() {
  router.push('/login-shelter')
}
</script>
