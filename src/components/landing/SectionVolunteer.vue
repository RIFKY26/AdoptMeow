<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()
</script>

<template>
  <section class="am-volunteer" id="relawan">
    <div class="am-container">
      <div class="am-volunteer__banner">
        <div class="am-volunteer__copy">
          <span class="am-volunteer__kicker">Bergabung &amp; Berkolaborasi</span>
          <h2>Bersama kita bisa menyelamatkan lebih banyak nyawa.</h2>
          <p>
            Jadilah adopter yang penuh komitmen, relawan pelapor yang sigap, atau mitra shelter yang membantu mencarikan rumah terbaik bagi mereka.
          </p>
        </div>
        <div class="am-volunteer__actions">
          <button type="button" class="am-btn am-btn--primary am-btn--lg" @click="router.push('/pilih-daftar')">
            Gabung Sekarang
          </button>
          <button type="button" class="am-btn am-btn--cream-outline am-btn--lg" @click="router.push('/register-shelter')">
            Daftar sebagai Shelter
          </button>
        </div>
      </div>
    </div>
  </section>
</template>
