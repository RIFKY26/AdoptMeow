<template>
  <main class="peringkat-page">
    <div class="main-header">
      <h1>Peringkat</h1>
      <span class="breadcrumb">PERINGKAT / KONTRIBUSI</span>
    </div>

    <p v-if="loading" class="state-msg"><i class="fa-solid fa-spinner fa-spin"></i> Memuat papan peringkat...</p>
    <p v-if="error" class="state-msg error">{{ error }}</p>

    <template v-else-if="!error">
      <!-- Empty state bila belum ada kontributor -->
      <section v-if="leaderboard.length === 0" class="pr-empty">
        <span class="pr-empty-icon"><i class="fa-solid fa-trophy"></i></span>
        <h2>Belum ada peringkat tercatat</h2>
        <p>Mulai laporkan kucing terlantar, berdonasi, atau mengadopsi untuk menjadi kontributor pertama di AdoptMeow.</p>
        <div class="pr-empty-actions">
          <router-link to="/lapor" class="rw-btn rw-btn--primary">Laporkan Kucing</router-link>
          <router-link to="/adopsi" class="rw-btn rw-btn--outline">Jelajahi Adopsi</router-link>
        </div>
      </section>

      <template v-else>
        <!-- Podium dinamis: aman untuk 1, 2, atau 3+ kontributor -->
        <section class="pr-podium" :class="`pr-podium--count-${topThree.length}`">
          <article
            v-for="user in topThree"
            :key="user.id"
            class="pr-podium-card"
            :class="[
              `pr-rank-${user.rank}`,
              { 'is-me': auth.user && user.id === auth.user.id },
            ]"
            @click="openDetailModal(user)"
          >
            <span class="pr-medal tabular-nums">#{{ user.rank }}</span>
            <div class="pr-avatar-wrap">
              <img v-if="user.avatar" :src="user.avatar" :alt="user.nama" class="pr-avatar-img" />
              <span v-else class="am-avatar-initials pr-avatar-initials">{{ initials(user.nama) }}</span>
            </div>
            <h3>
              {{ user.nama }}
              <span v-if="auth.user && user.id === auth.user.id" class="am-pill am-pill--success">Anda</span>
            </h3>
            <strong class="pr-total tabular-nums">{{ user.totalPoin }} poin</strong>
            <div class="pr-mini-stats tabular-nums">
              <span title="Adopsi"><i class="fa-solid fa-paw"></i> {{ user.poinAdopsi }}</span>
              <span title="Donasi"><i class="fa-solid fa-hand-holding-heart"></i> {{ user.poinDonasi }}</span>
              <span title="Lapor"><i class="fa-solid fa-flag"></i> {{ user.poinLapor }}</span>
            </div>
          </article>
        </section>

        <!-- Tabel lengkap -->
        <section class="pr-table-card">
          <table class="pr-table">
            <thead>
              <tr>
                <th>Peringkat</th>
                <th>Pengguna</th>
                <th class="tabular-nums">Adopsi</th>
                <th class="tabular-nums">Donasi</th>
                <th class="tabular-nums">Lapor</th>
                <th class="tabular-nums">Total Poin</th>
                <th>Detail</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="user in leaderboard"
                :key="user.id"
                :class="{ 'is-me': auth.user && user.id === auth.user.id }"
              >
                <td class="tabular-nums">
                  <span class="pr-rank-pill" :class="{ 'is-top': user.rank <= 3 }">#{{ user.rank }}</span>
                </td>
                <td>
                  <div class="pr-user-cell">
                    <img v-if="user.avatar" :src="user.avatar" :alt="user.nama" class="pr-row-avatar" />
                    <span v-else class="am-avatar-initials pr-row-initials">{{ initials(user.nama) }}</span>
                    <span class="pr-user-name">
                      {{ user.nama }}
                      <span v-if="auth.user && user.id === auth.user.id" class="am-pill am-pill--success">Anda</span>
                    </span>
                  </div>
                </td>
                <td class="tabular-nums">{{ user.poinAdopsi }}</td>
                <td class="tabular-nums">{{ user.poinDonasi }}</td>
                <td class="tabular-nums">{{ user.poinLapor }}</td>
                <td class="tabular-nums pr-score-cell">{{ user.totalPoin }}</td>
                <td>
                  <button type="button" class="pr-detail-btn" @click="openDetailModal(user)">
                    Lihat
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </section>
      </template>
    </template>
  </main>

  <!-- Modal Detail Kontribusi Poin -->
  <div v-if="isDetailModalOpen" class="modal-overlay" @click.self="closeDetailModal">
    <div class="modal-content">
      <div class="modal-header">
        <h3>Riwayat Kontribusi Poin</h3>
        <button type="button" class="modal-close" @click="closeDetailModal">&times;</button>
      </div>
      <div class="modal-body" v-if="selectedUser">
        <div class="pr-modal-hero">
          <img v-if="selectedUser.avatar" :src="selectedUser.avatar" :alt="selectedUser.nama" class="pr-avatar-img" />
          <span v-else class="am-avatar-initials pr-avatar-initials">{{ initials(selectedUser.nama) }}</span>
          <div>
            <h4>{{ selectedUser.nama }}</h4>
            <p class="tabular-nums">Peringkat #{{ selectedUser.rank }} &bull; {{ selectedUser.totalPoin }} poin</p>
          </div>
        </div>

        <p v-if="historyLoading" class="state-msg">Memuat riwayat poin...</p>
        <p v-else-if="historyError" class="state-msg error">{{ historyError }}</p>
        <p v-else-if="pointHistory.length === 0" class="state-msg">Belum ada riwayat poin tercatat.</p>
        <div v-else class="pr-history-list">
          <div v-for="item in pointHistory" :key="item.id" class="pr-history-item">
            <span class="pr-history-icon"><i :class="['fa-solid', item.icon || 'fa-star']"></i></span>
            <div class="pr-history-copy">
              <strong>{{ item.title }}</strong>
              <span>{{ item.description }} &bull; {{ item.date }}</span>
            </div>
            <span class="am-pill am-pill--success tabular-nums">+{{ item.points }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { getLeaderboard, getPointHistory } from '@/services/peringkatService'

const auth = useAuthStore()
const leaderboard = ref([])
const loading = ref(true)
const error = ref('')
const isDetailModalOpen = ref(false)
const selectedUser = ref(null)
const pointHistory = ref([])
const historyLoading = ref(false)
const historyError = ref('')

const topThree = computed(() => leaderboard.value.slice(0, 3))

function initials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase()
  return (name || 'SM').slice(0, 2).toUpperCase()
}

onMounted(async () => {
  try {
    leaderboard.value = await getLeaderboard()
  } catch (err) {
    error.value = 'Gagal memuat peringkat: ' + err.message
  } finally {
    loading.value = false
  }
})

async function openDetailModal(user) {
  selectedUser.value = user
  pointHistory.value = []
  historyError.value = ''
  historyLoading.value = true
  isDetailModalOpen.value = true
  try {
    pointHistory.value = await getPointHistory(user.id)
  } catch (err) {
    historyError.value = 'Gagal memuat riwayat: ' + err.message
  } finally {
    historyLoading.value = false
  }
}

function closeDetailModal() {
  isDetailModalOpen.value = false
}
</script>
