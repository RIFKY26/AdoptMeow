<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

function scrollToSection(id) {
  const el = document.getElementById(id)
  if (el) el.scrollIntoView({ behavior: 'smooth' })
}
</script>

<template>
  <footer class="am-footer">
    <div class="am-container">
      <div class="am-footer__grid">
        <div class="am-footer__brand">
          <div class="am-nav__brand">
            <span class="am-nav__mark" aria-hidden="true"><i class="fa-solid fa-paw"></i></span>
            <span class="am-nav__name">AdoptMeow</span>
          </div>
          <p>
            Menghubungkan pelapor, shelter, dan calon adopter dalam satu platform yang hangat, transparan, dan mudah digunakan.
          </p>
          <div class="am-footer__cta">
            <button type="button" class="am-btn am-btn--primary" @click="router.push('/auth')">Masuk</button>
            <button type="button" class="am-btn am-btn--outline" @click="router.push('/pilih-daftar')">Daftar</button>
          </div>
        </div>

        <div class="am-footer__col">
          <h4>Navigasi</h4>
          <ul>
            <li><a href="#beranda" @click.prevent="scrollToSection('beranda')">Beranda</a></li>
            <li><a href="#tentang-kami" @click.prevent="scrollToSection('tentang-kami')">Tentang Kami</a></li>
            <li><a href="#panduan" @click.prevent="scrollToSection('panduan')">Cara Kerja</a></li>
            <li><a href="#relawan" @click.prevent="scrollToSection('relawan')">Relawan</a></li>
          </ul>
        </div>

        <div class="am-footer__col">
          <h4>Layanan</h4>
          <ul>
            <li><router-link to="/adopsi">Adopsi Kucing</router-link></li>
            <li><router-link to="/donasi">Donasi</router-link></li>
            <li><router-link to="/lapor">Lapor Kucing</router-link></li>
            <li><router-link to="/rawat-kucing">Rawat Kucing</router-link></li>
          </ul>
        </div>

        <div class="am-footer__col">
          <h4>Kontak</h4>
          <ul class="am-footer__contact">
            <li><i class="fa-solid fa-phone"></i> <span>0882-2905-9233</span></li>
            <li><i class="fa-solid fa-envelope"></i> <span>adoptmeow@email.com</span></li>
            <li><i class="fa-brands fa-instagram"></i> <span>@adoptmeow</span></li>
          </ul>
        </div>
      </div>

      <div class="am-footer__bottom">
        <span>&copy; 2025 AdoptMeow &mdash; Kelompok 27</span>
        <span>Built with Vue 3 &amp; Supabase</span>
      </div>
    </div>
  </footer>
</template>
