<script setup>
import { useRouter } from 'vue-router'
import kucing from '@/assets/images/landing/kucing.png'
import cakar from '@/assets/images/landing/cakar.png'

const router = useRouter()
</script>

<template>
  <section class="am-hero" id="beranda">
    <div class="am-container am-hero__grid">
      <div class="am-hero__copy">
        <span class="am-eyebrow">
          <i class="fa-solid fa-heart"></i> Platform Peduli Kucing Terlantar
        </span>
        <h1 class="am-hero__title">
          Temukan <span class="am-hero__highlight">rumah hangat</span> bagi setiap jiwa kecil yang menunggu.
        </h1>
        <p class="am-hero__sub">
          AdoptMeow menghubungkan pelapor, shelter terverifikasi, dan calon adopter dalam satu tempat—dari penyelamatan hingga perawatan harian.
        </p>

        <div class="am-hero__cta">
          <button type="button" class="am-btn am-btn--primary am-btn--lg" @click="router.push('/auth')">
            <i class="fa-solid fa-paw"></i> Mulai Adopsi
          </button>
          <button type="button" class="am-btn am-btn--outline am-btn--lg" @click="router.push('/lapor')">
            <i class="fa-solid fa-flag"></i> Laporkan Kucing
          </button>
        </div>

        <div class="am-hero__trust">
          <div class="am-trust-item">
            <strong class="tabular-nums">100%</strong>
            <span>Gratis &amp; Transparan</span>
          </div>
          <div class="am-trust-sep" aria-hidden="true"></div>
          <div class="am-trust-item">
            <strong class="tabular-nums">Shelter</strong>
            <span>Mitra Terverifikasi</span>
          </div>
          <div class="am-trust-sep" aria-hidden="true"></div>
          <div class="am-trust-item">
            <strong class="tabular-nums">1 Akun</strong>
            <span>Adopsi, Lapor &amp; Rawat</span>
          </div>
        </div>
      </div>

      <div class="am-hero__visual">
        <div class="am-hero__frame">
          <img :src="kucing" alt="Kucing siap diadopsi di AdoptMeow" class="am-hero__cat" />
        </div>
        <img :src="cakar" alt="" aria-hidden="true" class="am-hero__paw" />

        <div class="am-float-card am-float-card--top">
          <span class="am-float-icon am-float-icon--sage"><i class="fa-solid fa-shield-heart"></i></span>
          <div>
            <strong>Shelter Terverifikasi</strong>
            <small>Proses adopsi aman &amp; jelas</small>
          </div>
        </div>

        <div class="am-float-card am-float-card--bottom">
          <span class="am-float-icon am-float-icon--terra"><i class="fa-solid fa-house-chimney-window"></i></span>
          <div>
            <strong>Siap Menyambut Sahabat Baru</strong>
            <small>Pantau status dari laporan hingga adopsi</small>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
