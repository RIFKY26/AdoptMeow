<script setup>
import { RouterView, useRoute, useRouter } from 'vue-router'
import Sidebar from './components/Sidebar.vue'
import ChatSidebar from './components/ChatSidebar.vue'
import AdoptMeowPawAvatar from './components/AdoptMeowPawAvatar.vue'
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useChat } from '@/composables/useChat'
import { getMyCats } from '@/services/rawatService'
import { configError } from '@/lib/supabase'

const router = useRouter()
const route = useRoute()
const chat = useChat()

const isSidebarOpen = ref(typeof window !== 'undefined' ? window.innerWidth > 768 : true)
const isBellDropdownOpen = ref(false)
const isDarkMode = ref(false)
const headerAvatarBroken = ref(false)

const auth = useAuthStore()
const catReminders = ref([])

async function loadReminders() {
  if (!auth.user) return (catReminders.value = [])
  try {
    const cats = await getMyCats(auth.user.id)
    catReminders.value = cats.flatMap((c) =>
      c.reminders.map((r) => ({ ...r, catName: c.name })),
    )
  } catch (err) {
    console.error('Gagal memuat pengingat:', err.message)
  }
}
watch(() => auth.user?.id, loadReminders, { immediate: true })
watch(() => auth.userAvatar, () => { headerAvatarBroken.value = false })

const activeReminders = computed(() => catReminders.value.filter((r) => r.checked))
const notificationCount = computed(() => activeReminders.value.length)

const isAuthLayout = computed(() => route.meta.layout === 'auth')
const isLandingLayout = computed(() => route.meta.layout === 'landing')
const isStandaloneLayout = computed(() => route.meta.layout === 'standalone')

const userInitials = computed(() => {
  const name = (auth.displayName || 'AM').trim()
  const parts = name.split(/\s+/).filter(Boolean)
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase()
  return name.slice(0, 2).toUpperCase()
})

function toggleSidebar() {
  isSidebarOpen.value = !isSidebarOpen.value
}

function toggleDarkMode() {
  isDarkMode.value = !isDarkMode.value
  document.documentElement.classList.toggle('dark-mode', isDarkMode.value)
  localStorage.setItem('darkMode', String(isDarkMode.value))
}

function openChatSidebar() {
  chat.openDrawer()
}

function closeChatSidebar() {
  chat.closeDrawer()
}

function goToProfile(event) {
  if (event) {
    event.preventDefault()
    event.stopPropagation()
  }
  router.push('/profil')
}

function goToSettings() {
  router.push({ path: '/profil', query: { tab: 'pengaturan' } })
}

function toggleBellDropdown() {
  isBellDropdownOpen.value = !isBellDropdownOpen.value
  if (isBellDropdownOpen.value) loadReminders()
}

function handleClickOutside(event) {
  const target = event.target
  if (!target.closest('.bell-container')) {
    isBellDropdownOpen.value = false
  }
}

onMounted(() => {
  const savedDarkMode = localStorage.getItem('darkMode') === 'true'
  isDarkMode.value = savedDarkMode
  document.documentElement.classList.toggle('dark-mode', savedDarkMode)

  document.addEventListener('click', handleClickOutside)
  updateLayoutClass()
})

watch(() => route.meta.layout, () => updateLayoutClass())
watch(
  () => route.fullPath,
  () => {
    if (window.innerWidth <= 768) isSidebarOpen.value = false
  },
)

function updateLayoutClass() {
  const appElement = document.getElementById('app')
  if (isLandingLayout.value) {
    document.body.classList.add('landing-page-active')
    if (appElement) {
      appElement.classList.add('landing-layout-active')
      appElement.style.display = 'block'
      appElement.style.width = '100%'
    }
  } else {
    document.body.classList.remove('landing-page-active')
    if (appElement) {
      appElement.classList.remove('landing-layout-active')
      appElement.style.display = ''
      appElement.style.width = ''
    }
  }
}

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<template>
  <div v-if="configError" class="config-banner" role="alert">{{ configError }}</div>
  <div class="app-root-shell" :class="{ 'landing-layout': isLandingLayout, 'landing-layout-wrapper': isLandingLayout, 'auth-layout-shell': isAuthLayout }">
    <RouterView v-if="isLandingLayout || isAuthLayout || isStandaloneLayout" />

    <template v-else>
      <div
        v-if="isSidebarOpen"
        class="sidebar-backdrop"
        aria-hidden="true"
        @click="isSidebarOpen = false"
      ></div>

      <Sidebar :isOpen="isSidebarOpen" @openChat="openChatSidebar" />

      <div class="main-content-wrapper" :class="{ 'full-width': !isSidebarOpen }">
        <header class="header">
          <div class="left-side">
            <button
              type="button"
              id="burgerMenuBtn"
              class="header-icon-btn"
              aria-label="Buka atau tutup menu samping"
              @click="toggleSidebar"
            >
              <i class="fa-solid fa-bars"></i>
            </button>
          </div>

          <div class="right-side">
            <button
              type="button"
              class="header-icon-btn"
              :title="isDarkMode ? 'Ganti ke Mode Terang' : 'Ganti ke Mode Gelap'"
              :aria-label="isDarkMode ? 'Mode terang' : 'Mode gelap'"
              @click="toggleDarkMode"
            >
              <i :class="isDarkMode ? 'fa-solid fa-sun' : 'fa-solid fa-moon'"></i>
            </button>

            <button
              type="button"
              class="header-icon-btn"
              title="Pengaturan"
              aria-label="Pengaturan"
              @click="goToSettings"
            >
              <i class="fa-solid fa-gear"></i>
            </button>

            <div class="bell-container">
              <button
                type="button"
                class="header-icon-btn header-bell-btn"
                title="Notifikasi & Pengingat"
                aria-label="Notifikasi"
                @click="toggleBellDropdown"
              >
                <i class="fa-solid fa-bell"></i>
                <span v-if="notificationCount > 0" class="notification-badge tabular-nums">
                  {{ notificationCount }}
                </span>
              </button>

              <div v-if="isBellDropdownOpen" class="bell-dropdown">
                <div class="bell-dropdown-header">
                  <h4>Notifikasi</h4>
                  <span class="notification-count-text tabular-nums">
                    {{ notificationCount }} aktif
                  </span>
                </div>
                <div class="bell-dropdown-body">
                  <div
                    v-for="reminder in activeReminders"
                    :key="reminder.id"
                    class="reminder-notification-item"
                  >
                    <div class="reminder-notification-icon">
                      <i class="fa-solid fa-cat"></i>
                    </div>
                    <div class="reminder-notification-content">
                      <div class="reminder-notification-title">{{ reminder.title }}</div>
                      <div class="reminder-notification-details">
                        <span class="cat-name">{{ reminder.catName }}</span>
                        <span class="reminder-time">
                          <i class="fa-solid fa-clock"></i> {{ reminder.time }}
                        </span>
                        <span class="reminder-frequency">{{ reminder.frequency }}</span>
                      </div>
                    </div>
                  </div>
                  <div v-if="activeReminders.length === 0" class="no-reminders">
                    <i class="fa-solid fa-bell-slash"></i>
                    <p>Belum ada notifikasi</p>
                  </div>
                </div>
                <div class="bell-dropdown-footer">
                  <router-link to="/rawat-kucing" @click="isBellDropdownOpen = false">
                    Kelola Pengingat
                  </router-link>
                </div>
              </div>
            </div>

            <button
              type="button"
              class="header-profile-btn"
              title="Profil"
              aria-label="Profil saya"
              @click.stop="goToProfile"
            >
              <img
                v-if="auth.userAvatar && !headerAvatarBroken"
                :src="auth.userAvatar"
                :alt="auth.displayName"
                class="header-avatar-img"
                @error="headerAvatarBroken = true"
              />
              <AdoptMeowPawAvatar v-else :size="36" :alt="auth.displayName || 'Profil'" />
            </button>
          </div>
        </header>

        <RouterView />
      </div>

      <ChatSidebar :isOpen="chat.isDrawerOpen.value" @close="closeChatSidebar" />
    </template>
  </div>
</template>

<style>
.app-root-shell {
  width: 100%;
  min-height: 100vh;
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
}

.auth-layout-shell {
  display: block;
  width: 100%;
  min-height: 100vh;
}

.header-avatar-img {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
  display: block;
}

.landing-layout {
  width: 100% !important;
  display: block !important;
}
</style>
