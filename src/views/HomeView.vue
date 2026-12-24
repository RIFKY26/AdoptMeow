<template>
  <ShelterDashboard v-if="auth.isVerifiedShelter" />
  <main v-else class="hm-page">
    <div class="main-header">
      <h1>Beranda</h1>
      <span class="breadcrumb">BERANDA</span>
    </div>

    <p v-if="loading" class="state-msg"><i class="fa-solid fa-spinner fa-spin"></i> Memuat beranda...</p>
    <p v-if="error" class="state-msg error">{{ error }}</p>

    <template v-if="!loading">
      <!-- Hero Banner Sambutan dengan Ilustrasi Penuh -->
      <section class="hm-hero">
        <img
          :src="bannerCats"
          alt="Ilustrasi kucing AdoptMeow"
          class="hm-hero__bg-img"
        />
        <div class="hm-hero__overlay" aria-hidden="true"></div>

        <!-- Ornamen jejak telapak kucing di area transisi tengah -->
        <div class="hm-hero__paws" aria-hidden="true">
          <i class="fa-solid fa-paw hm-paw hm-paw--1"></i>
          <i class="fa-solid fa-paw hm-paw hm-paw--2"></i>
          <i class="fa-solid fa-paw hm-paw hm-paw--3"></i>
          <i class="fa-solid fa-paw hm-paw hm-paw--4"></i>
        </div>

        <div class="hm-hero__copy">
          <p class="hm-hero__eyebrow">Halo, selamat datang kembali</p>
          <h2>{{ userData.nama || 'Sahabat Meow' }}</h2>
          <p class="hm-hero__sub">
            Yuk bantu kucing hari ini—temukan sahabat baru untuk diadopsi atau laporkan kucing yang membutuhkan pertolongan.
          </p>
          <div class="hm-hero__cta">
            <router-link to="/adopsi" class="hm-btn hm-btn--cream">
              <i class="fa-solid fa-paw"></i> Cari Kucing
            </router-link>
            <router-link to="/form-lapor" class="hm-btn hm-btn--cream-outline">
              <i class="fa-solid fa-flag"></i> Buat Laporan
            </router-link>
          </div>
        </div>
      </section>

      <!-- 3 KPI Poin -->
      <section class="hm-kpi-grid">
        <article class="hm-kpi-card">
          <span class="hm-kpi-icon is-sage"><i class="fa-solid fa-paw"></i></span>
          <div>
            <span class="hm-kpi-label">Poin Adopsi</span>
            <strong class="hm-kpi-val tabular-nums">{{ userData.poinAdopsi }}</strong>
          </div>
        </article>
        <article class="hm-kpi-card">
          <span class="hm-kpi-icon is-honey"><i class="fa-solid fa-flag"></i></span>
          <div>
            <span class="hm-kpi-label">Poin Lapor</span>
            <strong class="hm-kpi-val tabular-nums">{{ userData.poinLapor }}</strong>
          </div>
        </article>
        <article class="hm-kpi-card">
          <span class="hm-kpi-icon is-terra"><i class="fa-solid fa-hand-holding-heart"></i></span>
          <div>
            <span class="hm-kpi-label">Poin Donasi</span>
            <strong class="hm-kpi-val tabular-nums">{{ userData.poinDonasi }}</strong>
          </div>
        </article>
      </section>

      <!-- Grid Konten Utama -->
      <div class="hm-main-grid">
        <section class="hm-feed">
          <div class="hm-section-head">
            <h2>Mari Adopsi!</h2>
            <router-link to="/adopsi" class="hm-see-all">Lihat Semua <i class="fa-solid fa-arrow-right"></i></router-link>
          </div>

          <div class="hm-search">
            <i class="fa-solid fa-magnifying-glass"></i>
            <input type="search" v-model="searchQuery" placeholder="Cari kucing atau ras..." />
          </div>

          <div v-if="displayedCats.length === 0" class="hm-empty">
            <i class="fa-solid fa-paw"></i>
            <p>Belum ada kucing yang tersedia saat ini.</p>
          </div>

          <div v-else class="hm-cat-grid">
            <article v-for="cat in displayedCats" :key="cat.id" class="hm-cat-card">
              <router-link :to="`/adopsi/${cat.id}`" class="hm-cat-media">
                <img :src="cat.image || kucingSvg" :alt="cat.name" @error="onImgErr" />
              </router-link>
              <div class="hm-cat-body">
                <h3>{{ cat.name }}</h3>
                <div class="hm-tags">
                  <span class="hm-tag"><i :class="cat.tags.genderIcon"></i> {{ cat.tags.gender }}</span>
                  <span class="hm-tag"><i class="fa-solid fa-paw"></i> {{ cat.tags.breed }}</span>
                  <span class="hm-tag tabular-nums">{{ cat.tags.age }}</span>
                </div>
                <div class="hm-shelter-mini">
                  <img
                    v-if="cat.shelter.avatar && !brokenShelterIds[cat.id]"
                    :src="cat.shelter.avatar"
                    :alt="cat.shelter.name"
                    @error="brokenShelterIds[cat.id] = true"
                  />
                  <span v-else class="hm-shelter-initials">{{ getInitials(cat.shelter.name, 'SH') }}</span>
                  <span class="hm-shelter-name">{{ cat.shelter.name }}</span>
                </div>
                <p class="hm-cat-desc">{{ cat.description }}</p>
                <div class="hm-cat-footer">
                  <router-link :to="`/adopsi/${cat.id}`" class="hm-adopt-btn">Adopsi</router-link>
                </div>
              </div>
            </article>
          </div>
        </section>

        <!-- Panel Kanan -->
        <aside class="hm-side">
          <div class="hm-panel">
            <div class="hm-panel-head">
              <div>
                <h3>Aktivitas Kucingmu</h3>
                <span class="hm-date">{{ currentDate }}</span>
              </div>
              <router-link to="/rawat-kucing" class="hm-plus-btn" title="Kelola Rawat Kucing">
                <i class="fa-solid fa-plus"></i>
              </router-link>
            </div>
            <div v-if="recentActivities.length === 0" class="hm-panel-empty">
              <p>Belum ada aktivitas terjadwal.</p>
            </div>
            <div v-else class="hm-act-list">
              <div v-for="activity in recentActivities" :key="activity.id" class="hm-act-item">
                <div class="hm-date-box tabular-nums">
                  <strong>{{ activity.day }}</strong>
                  <span>{{ activity.month }}</span>
                </div>
                <div>
                  <h4>{{ activity.title }}</h4>
                  <p>{{ activity.description }}</p>
                </div>
              </div>
            </div>
          </div>

          <div class="hm-panel" v-if="adoptionStatus">
            <h3>Status Adopsi</h3>
            <p class="hm-status-title">{{ adoptionStatus.catName }}</p>
            <div class="hm-tags" style="margin:8px 0 12px;">
              <span class="hm-tag">{{ adoptionStatus.gender }}</span>
              <span class="hm-tag">{{ adoptionStatus.breed }}</span>
              <span class="hm-tag tabular-nums">{{ adoptionStatus.age }}</span>
            </div>
            <span class="am-pill" :class="adoptionStatus.status.includes('Disetujui') ? 'am-pill--success' : 'am-pill--warning'">
              {{ adoptionStatus.status }}
            </span>
          </div>

          <div class="hm-panel" v-if="reportStatus">
            <h3>Status Laporan</h3>
            <p class="hm-status-title">{{ reportStatus.catName }}</p>
            <div class="hm-tags" style="margin:8px 0 12px;">
              <span class="hm-tag">{{ reportStatus.gender }}</span>
              <span class="hm-tag">{{ reportStatus.breed }}</span>
              <span class="hm-tag tabular-nums">{{ reportStatus.age }}</span>
            </div>
            <span class="am-pill am-pill--success">
              <i class="fa-solid fa-check"></i> {{ reportStatus.status }}
            </span>
          </div>
        </aside>
      </div>
    </template>
  </main>
</template>

<script setup>
import { ref, computed, reactive, onMounted } from 'vue'
import kucingSvg from '@/assets/images/kucing.svg'
import bannerCats from '@/assets/beranda-banner-cats.jpg'
import { useAuthStore } from '@/stores/auth'
import ShelterDashboard from '@/components/shelter/ShelterDashboard.vue'
import { getCats } from '@/services/kucingService'
import { getStats } from '@/services/profilService'
import { getMyCats } from '@/services/rawatService'
import { getLatestApplication } from '@/services/adopsiService'
import { getLatestReport } from '@/services/laporService'
import { getInitials } from '@/services/storageService'

const auth = useAuthStore()
const points = ref({ poinAdopsi: 0, poinLapor: 0, poinDonasi: 0 })
const userData = computed(() => ({ nama: auth.displayName, ...points.value }))
const searchQuery = ref('')
const cats = ref([])
const brokenShelterIds = reactive({})
const recentActivities = ref([])
const adoptionStatus = ref(null)
const reportStatus = ref(null)
const loading = ref(true)
const error = ref('')

function onImgErr(e) {
  e.target.src = kucingSvg
}

onMounted(async () => {
  if (auth.isVerifiedShelter) {
    loading.value = false
    return
  }
  const id = auth.user.id
  const tasks = [
    getStats(id).then((s) => (points.value = s)),
    getCats().then((list) => {
      cats.value = list.map((c) => ({
        ...c,
        tags: { gender: c.gender, genderIcon: c.genderIcon, breed: c.breed, health: c.health, age: c.age },
      }))
    }),
    getMyCats(id).then((list) => {
      const today = new Date().toLocaleDateString('en-CA')
      recentActivities.value = list
        .flatMap((c) => c.activities.map((a) => ({ ...a, description: `${c.name}: ${a.details ?? ''}, ${a.time}` })))
        .filter((a) => a.date >= today)
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(0, 3)
    }),
    getLatestApplication(id).then((p) => {
      if (!p) return
      adoptionStatus.value = {
        catName: p.adopsi.headline,
        gender: p.adopsi.jenis_kelamin.jenis_kelamin,
        breed: p.adopsi.jenis_kucing.jenis_kucing,
        age: `${p.adopsi.usia} thn`,
        status: p.status,
      }
    }),
    getLatestReport(id).then((r) => {
      if (!r) return
      reportStatus.value = {
        catName: r.headline,
        gender: r.gender,
        breed: r.ras,
        age: r.usia == null ? '-' : `${r.usia} thn`,
        status: r.status,
      }
    }),
  ]
  const failed = (await Promise.allSettled(tasks)).find((t) => t.status === 'rejected')
  if (failed) error.value = 'Sebagian data gagal dimuat: ' + failed.reason.message
  loading.value = false
})

const displayedCats = computed(() => {
  const q = searchQuery.value.toLowerCase().trim()
  if (!q) return cats.value.slice(0, 4)
  return cats.value.filter((c) => c.name.toLowerCase().includes(q) || c.breed.toLowerCase().includes(q))
})

const currentDate = computed(() =>
  new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }),
)
</script>

<style scoped>
.hm-hero {
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  min-height: 245px;
  padding: 32px 36px;
  border-radius: var(--radius-2xl);
  background: #D95F24;
  color: #FAF7F2;
  margin-bottom: 22px;
  box-shadow: var(--shadow-md);
}

.hm-hero__bg-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: right center;
  pointer-events: none;
  z-index: 0;
}

.hm-hero__overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    #D95F24 0%,
    #D95F24 38%,
    rgba(217, 95, 36, 0.85) 48%,
    rgba(217, 95, 36, 0.18) 68%,
    rgba(217, 95, 36, 0) 100%
  );
  pointer-events: none;
  z-index: 1;
}

.hm-hero__paws {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 2;
}

.hm-paw {
  position: absolute;
  color: rgba(255, 245, 232, 0.28);
}

.hm-paw--1 { left: 42%; top: 18%; font-size: 22px; transform: rotate(-18deg); }
.hm-paw--2 { left: 47%; top: 54%; font-size: 16px; transform: rotate(15deg); }
.hm-paw--3 { left: 51%; bottom: 16%; font-size: 20px; transform: rotate(-28deg); }
.hm-paw--4 { left: 55%; top: 28%; font-size: 13px; transform: rotate(24deg); opacity: 0.2; }

.hm-hero__copy {
  position: relative;
  z-index: 3;
  max-width: 48%;
}

.hm-hero__eyebrow {
  font-size: 13.5px;
  font-weight: 600;
  color: rgba(250, 247, 242, 0.9);
  margin-bottom: 4px;
}

.hm-hero__copy h2 {
  font-size: clamp(1.6rem, 2.8vw, 2.2rem);
  font-weight: 800;
  color: #FFFFFF;
  margin-bottom: 8px;
}

.hm-hero__sub {
  font-size: 14.5px;
  color: rgba(250, 247, 242, 0.92);
  max-width: 520px;
  margin-bottom: 18px;
  line-height: 1.55;
}

.hm-hero__cta {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.hm-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 18px;
  border-radius: var(--radius-md);
  font-size: 13.5px;
  font-weight: 700;
  text-decoration: none;
}

.hm-btn--cream {
  background: #FAF7F2;
  color: #1F1712;
}

.hm-btn--cream-outline {
  background: transparent;
  color: #FAF7F2;
  border: 1.5px solid rgba(250, 247, 242, 0.55);
}

.hm-hero__media img {
  width: 140px;
  height: auto;
  filter: drop-shadow(0 12px 24px rgba(0, 0, 0, 0.2));
}

/* KPI */
.hm-kpi-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}

.hm-kpi-card {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px 20px;
  border-radius: var(--radius-xl);
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
}

.hm-kpi-icon {
  width: 46px;
  height: 46px;
  border-radius: 14px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  flex-shrink: 0;
}

.hm-kpi-icon.is-sage { background: var(--accent-secondary-soft); color: var(--accent-secondary); }
.hm-kpi-icon.is-honey { background: var(--accent-honey-soft); color: var(--accent-honey-ink); }
.hm-kpi-icon.is-terra { background: var(--accent-primary-soft); color: var(--accent-primary); }

.hm-kpi-label {
  display: block;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--ink-secondary);
}

.hm-kpi-val {
  font-family: var(--font-display);
  font-size: 26px;
  font-weight: 800;
  color: var(--ink-primary);
}

/* Main Grid */
.hm-main-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.85fr) minmax(260px, 1fr);
  gap: 22px;
  align-items: start;
}

.hm-section-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.hm-section-head h2 {
  font-size: 20px;
  font-weight: 800;
}

.hm-see-all {
  font-size: 13px;
  font-weight: 700;
  color: var(--accent-primary);
  text-decoration: none;
}

.hm-search {
  position: relative;
  margin-bottom: 16px;
}

.hm-search i {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--ink-muted);
}

.hm-search input {
  width: 100%;
  padding: 10px 14px 10px 40px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface);
  color: var(--ink-primary);
  font-size: 14px;
}

.hm-cat-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
  gap: 16px;
}

.hm-cat-card {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-xl);
  overflow: hidden;
}

.hm-cat-media {
  aspect-ratio: 4 / 3;
  background: var(--bg-surface-alt);
  overflow: hidden;
}

.hm-cat-media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 22%;
}

.hm-cat-body {
  display: flex;
  flex-direction: column;
  flex: 1;
  padding: 14px 16px 16px;
  gap: 8px;
}

.hm-cat-body h3 {
  font-size: 16.5px;
  font-weight: 800;
}

.hm-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.hm-tag {
  padding: 3px 9px;
  border-radius: var(--radius-pill);
  background: var(--bg-surface-alt);
  color: var(--ink-primary);
  font-size: 11.5px;
  font-weight: 600;
}

.hm-shelter-mini {
  display: flex;
  align-items: center;
  gap: 8px;
}

.hm-shelter-mini img,
.hm-shelter-initials {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
}

.hm-shelter-initials {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--accent-secondary-soft);
  color: var(--accent-secondary);
  font-size: 10px;
  font-weight: 800;
}

.hm-shelter-name {
  font-size: 12px;
  font-weight: 600;
  color: var(--ink-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.hm-cat-desc {
  font-size: 13px;
  color: var(--ink-secondary);
  line-height: 1.45;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.hm-cat-footer {
  margin-top: auto;
  padding-top: 8px;
}

.hm-adopt-btn {
  display: block;
  width: 100%;
  text-align: center;
  padding: 9px 14px;
  border-radius: var(--radius-md);
  background: var(--accent-primary);
  color: #fff;
  font-size: 13.5px;
  font-weight: 700;
  text-decoration: none;
}

.hm-adopt-btn:hover {
  background: var(--accent-primary-hover);
}

/* Right Side */
.hm-side {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.hm-panel {
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-xl);
  padding: 20px;
}

.hm-panel h3 {
  font-size: 16px;
  font-weight: 700;
  margin-bottom: 4px;
}

.hm-panel-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 10px;
  margin-bottom: 14px;
}

.hm-date {
  font-size: 12px;
  color: var(--ink-muted);
}

.hm-plus-btn {
  width: 32px;
  height: 32px;
  border-radius: 10px;
  background: var(--accent-primary-soft);
  color: var(--accent-primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
}

.hm-panel-empty,
.hm-empty {
  padding: 24px 16px;
  text-align: center;
  border-radius: var(--radius-md);
  background: var(--bg-main);
  color: var(--ink-muted);
  font-size: 13.5px;
}

.hm-act-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.hm-act-item {
  display: flex;
  gap: 12px;
  padding: 10px;
  border-radius: var(--radius-md);
  background: var(--bg-main);
}

.hm-date-box {
  width: 44px;
  padding: 6px 4px;
  border-radius: 10px;
  background: var(--accent-secondary-soft);
  color: var(--accent-secondary);
  text-align: center;
  flex-shrink: 0;
}

.hm-date-box strong {
  display: block;
  font-size: 15px;
  line-height: 1.1;
}

.hm-date-box span {
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
}

.hm-act-item h4 {
  font-size: 13.5px;
  font-weight: 700;
}

.hm-act-item p {
  font-size: 12px;
  color: var(--ink-secondary);
}

.hm-status-title {
  font-size: 15px;
  font-weight: 700;
  margin-top: 6px;
}

@media (max-width: 960px) {
  .hm-main-grid {
    grid-template-columns: 1fr;
  }

  .hm-kpi-grid {
    grid-template-columns: 1fr;
  }

  .hm-hero {
    padding: 24px 22px;
    min-height: 210px;
  }

  .hm-hero__copy {
    max-width: 100%;
  }

  .hm-hero__overlay {
    background: linear-gradient(
      90deg,
      rgba(217, 95, 36, 0.94) 0%,
      rgba(217, 95, 36, 0.86) 55%,
      rgba(217, 95, 36, 0.45) 100%
    );
  }

  .hm-hero__paws {
    display: none;
  }
}
</style>
