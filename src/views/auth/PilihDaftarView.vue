<template>
  <main class="pilihan-login-container">
    <div class="login-box">
      <router-link to="/" class="pilihan-back-link">
        <i class="fa-solid fa-arrow-left"></i> Kembali ke Beranda
      </router-link>

      <img :src="kucingImage" alt="Ilustrasi Kucing AdoptMeow" class="cat-image" />
      <h2 class="login-title">Daftar Akun AdoptMeow</h2>
      <p class="description">
        Pilih jenis akun sesuai kebutuhan Anda. Semua akun baru dimulai aman, dan pengajuan shelter akan diverifikasi admin.
      </p>

      <div class="pilihan-roles-grid">
        <button
          type="button"
          class="role-select-card role-select-card--adopter"
          @click="router.push('/register-user')"
        >
          <span class="role-select-icon"><i class="fa-solid fa-paw"></i></span>
          <h3>Pecinta Kucing (Adopter)</h3>
          <p>
            Ajukan adopsi kucing, laporkan kucing terlantar, berdonasi, dan kelola pengingat perawatan kucing peliharaan.
          </p>
          <span class="role-select-cta">
            Daftar sebagai Adopter <i class="fa-solid fa-arrow-right"></i>
          </span>
        </button>

        <button
          type="button"
          class="role-select-card role-select-card--shelter"
          @click="router.push('/register-shelter')"
        >
          <span class="role-select-icon"><i class="fa-solid fa-house-chimney"></i></span>
          <h3>Shelter / Komunitas</h3>
          <p>
            Ajukan akun shelter untuk mengelola katalog adopsi, kampanye donasi, dan penanganan laporan kucing setelah diverifikasi admin.
          </p>
          <span class="role-select-cta">
            Daftar sebagai Shelter <i class="fa-solid fa-arrow-right"></i>
          </span>
        </button>
      </div>

      <p style="margin-top: 26px; font-size: 14px; color: var(--ink-secondary);">
        Sudah punya akun?
        <router-link to="/auth" style="color: var(--accent-primary); font-weight: 700; text-decoration: none;">
          Masuk di sini
        </router-link>
      </p>
    </div>
  </main>
</template>

<script setup>
import { useRouter } from 'vue-router'
import '@/assets/css/PilihanLogin.css'
import kucingImage from '@/assets/images/kucing.svg'

const router = useRouter()
</script>
