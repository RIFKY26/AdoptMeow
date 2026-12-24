<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const isScrolled = ref(false)
const isMobileOpen = ref(false)

const links = [
  { id: 'beranda', label: 'Beranda' },
  { id: 'tentang-kami', label: 'Tentang Kami' },
  { id: 'panduan', label: 'Cara Kerja' },
  { id: 'relawan', label: 'Relawan' },
]

function onScroll() {
  isScrolled.value = window.scrollY > 18
}

function scrollToSection(id) {
  isMobileOpen.value = false
  const el = document.getElementById(id)
  if (el) el.scrollIntoView({ behavior: 'smooth' })
}

function goLogin() {
  isMobileOpen.value = false
  router.push('/auth')
}

function goRegister() {
  isMobileOpen.value = false
  router.push('/pilih-daftar')
}

onMounted(() => window.addEventListener('scroll', onScroll, { passive: true }))
onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))
</script>

<template>
  <header class="am-nav" :class="{ 'is-scrolled': isScrolled }">
    <div class="am-nav__inner">
      <a href="#beranda" class="am-nav__brand" @click.prevent="scrollToSection('beranda')">
        <span class="am-nav__mark" aria-hidden="true">
          <i class="fa-solid fa-paw"></i>
        </span>
        <span class="am-nav__name">AdoptMeow</span>
      </a>

      <nav class="am-nav__links" aria-label="Navigasi utama">
        <a
          v-for="item in links"
          :key="item.id"
          :href="`#${item.id}`"
          class="am-nav__link"
          @click.prevent="scrollToSection(item.id)"
        >
          {{ item.label }}
        </a>
      </nav>

      <div class="am-nav__actions">
        <button type="button" class="am-btn am-btn--ghost" @click="goLogin">Masuk</button>
        <button type="button" class="am-btn am-btn--primary" @click="goRegister">Daftar</button>
      </div>

      <button
        type="button"
        class="am-nav__toggle"
        :aria-expanded="isMobileOpen"
        aria-label="Buka menu navigasi"
        @click="isMobileOpen = !isMobileOpen"
      >
        <i :class="isMobileOpen ? 'fa-solid fa-xmark' : 'fa-solid fa-bars'"></i>
      </button>
    </div>

    <div v-if="isMobileOpen" class="am-nav__drawer">
      <a
        v-for="item in links"
        :key="item.id"
        :href="`#${item.id}`"
        class="am-nav__drawer-link"
        @click.prevent="scrollToSection(item.id)"
      >
        {{ item.label }}
      </a>
      <div class="am-nav__drawer-actions">
        <button type="button" class="am-btn am-btn--ghost" @click="goLogin">Masuk</button>
        <button type="button" class="am-btn am-btn--primary" @click="goRegister">Daftar</button>
      </div>
    </div>
  </header>
</template>
