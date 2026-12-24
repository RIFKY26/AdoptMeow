<template>
  <ShelterAdopsi v-if="auth.isVerifiedShelter" />
  <main v-else class="ad-user-page">
    <div class="main-header">
      <h1>Adopsi</h1>
      <span class="breadcrumb">ADOPSI / DAFTAR KUCING</span>
    </div>

    <p v-if="loading" class="state-msg"><i class="fa-solid fa-spinner fa-spin"></i> Memuat katalog kucing...</p>
    <p v-if="error" class="state-msg error">{{ error }}</p>

    <template v-if="!loading && !error">
      <!-- Bar Filter & Pencarian -->
      <div class="adu-controls">
        <button
          type="button"
          class="adu-filter-btn"
          :class="{ 'is-active': isFilterOpen || activeFilterCount > 0 }"
          @click="isFilterOpen = !isFilterOpen"
        >
          <i class="fa-solid fa-sliders"></i>
          <span>Filter</span>
          <span v-if="activeFilterCount > 0" class="adu-filter-count tabular-nums">
            {{ activeFilterCount }}
          </span>
        </button>

        <div class="adu-search">
          <i class="fa-solid fa-magnifying-glass"></i>
          <input
            type="search"
            v-model="searchQuery"
            placeholder="Cari nama kucing, ras, atau lokasi..."
          />
        </div>

        <button
          v-if="activeFilterCount > 0 || searchQuery"
          type="button"
          class="adu-reset-btn"
          @click="clearFilters"
        >
          Reset
        </button>
      </div>

      <!-- Panel Filter -->
      <transition name="slide-fade">
        <div v-if="isFilterOpen" class="adu-filter-panel">
          <div class="adu-filter-group">
            <h4><i class="fa-solid fa-venus-mars"></i> Jenis Kelamin</h4>
            <div class="adu-chip-list">
              <button
                v-for="g in genderOptions"
                :key="g"
                type="button"
                class="adu-filter-chip"
                :class="{ 'is-selected': selectedFilters.gender.includes(g) }"
                @click="toggleFilter('gender', g)"
              >
                {{ titleCase(g) }}
              </button>
            </div>
          </div>

          <div class="adu-filter-group">
            <h4><i class="fa-solid fa-paw"></i> Ras Kucing</h4>
            <div class="adu-chip-list">
              <button
                v-for="r in breedOptions"
                :key="r"
                type="button"
                class="adu-filter-chip"
                :class="{ 'is-selected': selectedFilters.ras.includes(r) }"
                @click="toggleFilter('ras', r)"
              >
                {{ titleCase(r) }}
              </button>
            </div>
          </div>
        </div>
      </transition>

      <!-- Empty State -->
      <div v-if="filteredCats.length === 0" class="adu-empty">
        <i class="fa-solid fa-paw"></i>
        <h3>Tidak ada kucing yang sesuai</h3>
        <p>Coba ubah kata kunci pencarian atau reset filter untuk melihat semua kucing.</p>
        <button type="button" class="adu-btn-primary" @click="clearFilters">Reset Filter</button>
      </div>

      <!-- Grid Kartu Seragam -->
      <section v-else class="adu-grid">
        <article v-for="cat in filteredCats" :key="cat.id" class="adu-card">
          <RouterLink :to="'/adopsi/' + cat.id" class="adu-card__media">
            <img :src="cat.gambar || fallbackCat" :alt="cat.nama" @error="onImgErr" />
          </RouterLink>

          <div class="adu-card__body">
            <h2 class="adu-card__title">{{ cat.nama }}</h2>

            <div class="adu-tags">
              <span class="adu-tag">
                <i :class="cat.gender === 'betina' ? 'fa-solid fa-venus' : 'fa-solid fa-mars'"></i>
                {{ titleCase(cat.gender) }}
              </span>
              <span class="adu-tag">
                <i class="fa-solid fa-paw"></i>
                {{ titleCase(cat.ras) }}
              </span>
              <span class="adu-tag adu-tag--health">
                <i class="fa-solid fa-heart-pulse"></i>
                {{ titleCase(cat.kondisi) }}
              </span>
              <span class="adu-tag tabular-nums">
                <i class="fa-regular fa-calendar"></i>
                {{ cat.umurTeks }}
              </span>
            </div>

            <div class="adu-shelter-row">
              <img
                v-if="cat.shelter.avatar && !brokenShelterIds[cat.id]"
                :src="cat.shelter.avatar"
                :alt="cat.shelter.nama"
                class="adu-shelter-avatar"
                @error="brokenShelterIds[cat.id] = true"
              />
              <span v-else class="adu-shelter-initials">
                {{ getInitials(cat.shelter.nama, 'SH') }}
              </span>
              <div class="adu-shelter-text">
                <strong>{{ cat.shelter.nama }}</strong>
                <span><i class="fa-solid fa-location-dot"></i> {{ cat.shelter.lokasi }}</span>
              </div>
            </div>

            <p class="adu-card__desc">{{ cat.deskripsi }}</p>

            <div class="adu-card__footer">
              <RouterLink :to="'/adopsi/' + cat.id" class="adu-btn-ghost">
                Lihat Detail
              </RouterLink>
              <RouterLink :to="'/adopsi/' + cat.id" class="adu-btn-primary">
                Adopsi
              </RouterLink>
            </div>
          </div>
        </article>
      </section>
    </template>
  </main>
</template>

<script setup>
import { ref, computed, reactive, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import ShelterAdopsi from '@/components/shelter/ShelterAdopsi.vue'
import { getCats } from '@/services/kucingService'
import { getInitials } from '@/services/storageService'
import fallbackCat from '@/assets/images/kucing.svg'

const auth = useAuthStore()
const isFilterOpen = ref(false)
const searchQuery = ref('')
const selectedFilters = ref({ gender: [], ras: [] })
const allCatsData = ref([])
const brokenShelterIds = reactive({})
const loading = ref(true)
const error = ref('')

const genderOptions = ['jantan', 'betina']

const breedOptions = computed(() => {
  const fromData = allCatsData.value.map((c) => c.ras).filter(Boolean)
  return Array.from(new Set(['domestik', 'persia', 'anggora', 'siam', 'british', ...fromData]))
})

const activeFilterCount = computed(
  () => selectedFilters.value.gender.length + selectedFilters.value.ras.length,
)

function titleCase(str = '') {
  return String(str)
    .toLowerCase()
    .replace(/\b\w/g, (ch) => ch.toUpperCase())
}

function toggleFilter(group, value) {
  const list = selectedFilters.value[group]
  const idx = list.indexOf(value)
  if (idx >= 0) list.splice(idx, 1)
  else list.push(value)
}

function clearFilters() {
  selectedFilters.value = { gender: [], ras: [] }
  searchQuery.value = ''
}

function onImgErr(e) {
  e.target.src = fallbackCat
}

onMounted(async () => {
  if (auth.isVerifiedShelter) {
    loading.value = false
    return
  }
  try {
    allCatsData.value = (await getCats()).map((c) => ({
      id: c.id,
      nama: c.name,
      gender: c.gender.toLowerCase(),
      ras: c.breed.toLowerCase(),
      kondisi: c.health,
      umurTeks: c.age,
      gambar: c.image,
      deskripsi: c.description,
      shelter: { nama: c.shelter.name, lokasi: c.shelter.location, avatar: c.shelter.avatar },
    }))
  } catch (err) {
    error.value = 'Gagal memuat daftar kucing: ' + err.message
  } finally {
    loading.value = false
  }
})

const filteredCats = computed(() => {
  const q = searchQuery.value.toLowerCase().trim()
  const { gender, ras } = selectedFilters.value
  return allCatsData.value.filter(
    (c) =>
      (!gender.length || gender.includes(c.gender)) &&
      (!ras.length || ras.includes(c.ras)) &&
      (!q ||
        c.nama.toLowerCase().includes(q) ||
        c.ras.toLowerCase().includes(q) ||
        c.shelter.lokasi.toLowerCase().includes(q) ||
        c.deskripsi.toLowerCase().includes(q)),
  )
})
</script>

<style scoped>
.adu-controls {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 18px;
}

.adu-filter-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  border-radius: var(--radius-md);
  border: 1.5px solid var(--border-strong);
  background: var(--bg-surface);
  color: var(--ink-primary);
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: background-color var(--transition-fast), border-color var(--transition-fast), color var(--transition-fast);
}

.adu-filter-btn:hover,
.adu-filter-btn.is-active {
  background: var(--accent-primary-soft);
  border-color: var(--accent-primary);
  color: var(--accent-primary-hover);
}

.adu-filter-count {
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  border-radius: 999px;
  background: var(--accent-primary);
  color: #fff;
  font-size: 11px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.adu-search {
  position: relative;
  flex: 1;
  min-width: 220px;
}

.adu-search i {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--ink-muted);
  font-size: 14px;
}

.adu-search input {
  width: 100%;
  padding: 10px 14px 10px 40px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-subtle);
  background: var(--bg-surface);
  color: var(--ink-primary);
  font-size: 14px;
}

.adu-reset-btn {
  padding: 10px 14px;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-subtle);
  background: transparent;
  color: var(--ink-secondary);
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
}

.adu-reset-btn:hover {
  color: var(--ink-primary);
  background: var(--bg-surface-alt);
}

.adu-filter-panel {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 20px;
  padding: 18px 20px;
  margin-bottom: 22px;
  border-radius: var(--radius-xl);
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
}

.adu-filter-group h4 {
  font-size: 13px;
  font-weight: 700;
  color: var(--ink-secondary);
  margin-bottom: 10px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.adu-chip-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.adu-filter-chip {
  padding: 6px 14px;
  border-radius: var(--radius-pill);
  border: 1px solid var(--border-subtle);
  background: var(--bg-main);
  color: var(--ink-primary);
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.adu-filter-chip.is-selected {
  background: var(--accent-primary);
  border-color: var(--accent-primary);
  color: #fff;
}

/* Equal-height grid */
.adu-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(290px, 1fr));
  gap: 20px;
}

.adu-card {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-xl);
  overflow: hidden;
  transition: transform var(--transition-base), box-shadow var(--transition-base);
}

.adu-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-md);
}

.adu-card__media {
  display: block;
  aspect-ratio: 4 / 3;
  background: var(--bg-surface-alt);
  overflow: hidden;
}

.adu-card__media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 22%;
}

.adu-card__body {
  display: flex;
  flex-direction: column;
  flex: 1;
  padding: 18px 20px 20px;
  gap: 10px;
}

.adu-card__title {
  font-size: 19px;
  font-weight: 800;
  color: var(--ink-primary);
}

.adu-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.adu-tag {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border-radius: var(--radius-pill);
  background: var(--bg-surface-alt);
  color: var(--ink-primary);
  font-size: 12px;
  font-weight: 600;
}

.adu-tag i {
  color: var(--accent-primary);
  font-size: 11px;
}

.adu-tag--health {
  background: var(--status-success-bg);
  color: var(--status-success-text);
}

.adu-tag--health i {
  color: var(--status-success-text);
}

.adu-shelter-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: var(--radius-md);
  background: var(--bg-main);
  border: 1px solid var(--border-subtle);
}

.adu-shelter-avatar,
.adu-shelter-initials {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
}

.adu-shelter-initials {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--accent-secondary-soft);
  color: var(--accent-secondary);
  font-size: 11px;
  font-weight: 800;
}

.adu-shelter-text {
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.adu-shelter-text strong {
  font-size: 12.5px;
  color: var(--ink-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.adu-shelter-text span {
  font-size: 11.5px;
  color: var(--ink-secondary);
}

.adu-card__desc {
  font-size: 13.5px;
  color: var(--ink-secondary);
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.adu-card__footer {
  margin-top: auto;
  padding-top: 12px;
  border-top: 1px solid var(--border-subtle);
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.adu-btn-primary,
.adu-btn-ghost {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 9px 14px;
  border-radius: var(--radius-md);
  font-size: 13.5px;
  font-weight: 700;
  text-decoration: none;
  border: 1px solid transparent;
  cursor: pointer;
}

.adu-btn-primary {
  background: var(--accent-primary);
  color: #fff;
}

.adu-btn-primary:hover {
  background: var(--accent-primary-hover);
}

.adu-btn-ghost {
  background: var(--bg-surface);
  color: var(--ink-primary);
  border-color: var(--border-strong);
}

.adu-btn-ghost:hover {
  background: var(--bg-surface-alt);
}

.adu-empty {
  padding: 48px 24px;
  text-align: center;
  background: var(--bg-surface);
  border: 1px solid var(--border-subtle);
  border-radius: var(--radius-2xl);
  color: var(--ink-secondary);
}

.adu-empty i {
  font-size: 30px;
  color: var(--accent-primary);
  margin-bottom: 10px;
}

.adu-empty h3 {
  font-size: 19px;
  color: var(--ink-primary);
  margin-bottom: 6px;
}

.adu-empty p {
  font-size: 14px;
  margin-bottom: 18px;
}
</style>
