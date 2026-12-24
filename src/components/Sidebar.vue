<template>
  <aside class="sidebar" :class="{ hidden: !isOpen }">
    <RouterLink to="/app/home" class="sidebar-header">
      <span class="sidebar-logo-mark" aria-hidden="true">
        <i class="fa-solid fa-paw"></i>
      </span>
      <span class="sidebar-brand-name">AdoptMeow</span>
    </RouterLink>

    <nav aria-label="Menu aplikasi">
      <h3>{{ auth.isAdmin ? 'Panel Admin' : 'Menu Utama' }}</h3>
      <ul v-if="auth.isAdmin">
        <li>
          <RouterLink to="/admin">
            <i class="fa-solid fa-shield-halved"></i>
            <span>Verifikasi Shelter</span>
          </RouterLink>
        </li>
      </ul>

      <ul v-else-if="auth.isVerifiedShelter">
        <li>
          <RouterLink to="/app/home">
            <i class="fa-solid fa-chart-pie"></i>
            <span>Beranda</span>
          </RouterLink>
        </li>
        <li>
          <RouterLink to="/lapor">
            <i class="fa-solid fa-inbox"></i>
            <span>Laporan Masuk</span>
          </RouterLink>
        </li>
        <li>
          <RouterLink to="/adopsi">
            <i class="fa-solid fa-paw"></i>
            <span>Kelola Adopsi</span>
          </RouterLink>
        </li>
        <li>
          <RouterLink to="/donasi">
            <i class="fa-solid fa-hand-holding-heart"></i>
            <span>Kelola Donasi</span>
          </RouterLink>
        </li>
      </ul>

      <ul v-else>
        <li>
          <RouterLink to="/app/home">
            <i class="fa-solid fa-house"></i>
            <span>Beranda</span>
          </RouterLink>
        </li>
        <li>
          <RouterLink to="/lapor">
            <i class="fa-solid fa-flag"></i>
            <span>Lapor</span>
          </RouterLink>
        </li>
        <li>
          <RouterLink to="/adopsi">
            <i class="fa-solid fa-paw"></i>
            <span>Adopsi</span>
          </RouterLink>
        </li>
        <li>
          <RouterLink to="/donasi">
            <i class="fa-solid fa-hand-holding-heart"></i>
            <span>Donasi</span>
          </RouterLink>
        </li>
        <li>
          <RouterLink to="/peringkat">
            <i class="fa-solid fa-trophy"></i>
            <span>Peringkat</span>
          </RouterLink>
        </li>
        <li>
          <RouterLink to="/rawat-kucing">
            <i class="fa-solid fa-notes-medical"></i>
            <span>Rawat Kucing</span>
          </RouterLink>
        </li>
      </ul>

      <template v-if="!auth.isAdmin">
      <h3>{{ auth.isVerifiedShelter ? 'Akun Shelter' : 'Pengguna' }}</h3>
      <ul>
        <li>
          <RouterLink to="/profil">
            <i :class="auth.isVerifiedShelter ? 'fa-solid fa-house-chimney' : 'fa-solid fa-user'"></i>
            <span>{{ auth.isVerifiedShelter ? 'Profil Shelter' : 'Profil' }}</span>
          </RouterLink>
        </li>
        <li class="chat-menu-item">
          <button @click.prevent="handleOpenChat" class="chat-link-btn" type="button">
            <i class="fa-solid fa-comments"></i>
            <span>Chat</span>
            <span v-if="totalUnread > 0" class="sidebar-unread-badge tabular-nums">
              {{ totalUnread }}
            </span>
          </button>
        </li>
      </ul>
      </template>
    </nav>

    <div class="sidebar-footer">
      <div class="sidebar-user" v-if="auth.user">
        <img
          v-if="auth.userAvatar && !avatarBroken"
          :src="auth.userAvatar"
          :alt="auth.displayName"
          class="sidebar-user-avatar-img"
          @error="avatarBroken = true"
        />
        <AdoptMeowPawAvatar v-else :size="34" :alt="auth.displayName || 'AdoptMeow'" />
        <div class="sidebar-user-meta">
          <strong class="sidebar-user-name">{{ auth.displayName || 'Sahabat Meow' }}</strong>
          <span class="sidebar-user-role">
            {{
              auth.isAdmin
                ? 'Administrator'
                : auth.isVerifiedShelter
                  ? 'Shelter Terverifikasi'
                  : auth.isPendingShelter
                    ? 'Shelter (Menunggu)'
                    : 'Adopter'
            }}
          </span>
        </div>
      </div>
      <button @click="handleLogout" class="logout-btn" type="button">
        <i class="fa-solid fa-right-from-bracket"></i>
        <span>Keluar</span>
      </button>
    </div>
  </aside>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useChat } from '@/composables/useChat'
import AdoptMeowPawAvatar from './AdoptMeowPawAvatar.vue'

defineProps({
  isOpen: Boolean,
})

const router = useRouter()
const auth = useAuthStore()
const avatarBroken = ref(false)
watch(() => auth.userAvatar, () => { avatarBroken.value = false })
const { totalUnread } = useChat()
const emit = defineEmits(['openChat'])

const userInitials = computed(() => {
  const name = (auth.displayName || 'AM').trim()
  const parts = name.split(/\s+/).filter(Boolean)
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase()
  return name.slice(0, 2).toUpperCase()
})

function handleOpenChat(event) {
  event?.preventDefault()
  event?.stopPropagation()
  emit('openChat')
}

async function handleLogout() {
  await auth.logout()
  router.push('/')
}
</script>

<style scoped>
.sidebar-unread-badge {
  margin-left: auto;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  border-radius: 999px;
  background: var(--accent-primary);
  color: #fff;
  font-size: 11px;
  font-weight: 800;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.sidebar-user-avatar-img {
  width: 34px;
  height: 34px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
}
</style>
