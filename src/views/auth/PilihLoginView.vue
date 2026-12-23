<template>
  <main class="pilihan-login-container">
    <div class="login-box">
      <h2 class="login-title">Login</h2>
      <img :src="kucingImage" alt="Ilustrasi Kucing Lucu" class="cat-image">
      <p class="description">
        Silakan pilih salah satu akun yang sesuai dengan peran Anda untuk melanjutkan proses login!
      </p>
      <div class="button-group">
        <button class="btn btn-cat-lover" @click="goToUserLogin">Pecinta Kucing</button>
        <button class="btn btn-shelter" @click="goToShelterLogin">Shelter</button>
      </div>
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

