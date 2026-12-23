<template>
  <main>
    <div class="main-header">
      <h1>Adopsi</h1>
      <span class="breadcrumb">ADOPSI / DAFTAR KUCING</span>
    </div>

    <p v-if="loading" class="state-msg"><i class="fa-solid fa-spinner fa-spin"></i> Memuat...</p>
    <p v-if="error" class="state-msg error">{{ error }}</p>


    <div class="adoption-controls">
      <div class="control-buttons">
        <button @click="toggleFilter" :class="{ active: isFilterOpen }">
          <i class="fa-solid fa-filter"></i> Filter
        </button>
        <button @click="showList" :class="{ active: !isFilterOpen }">
          <i class="fa-solid fa-list"></i> Semua
        </button>
      </div>

      <div class="search-bar">
        <i class="fa-solid fa-search"></i>
        <input type="text" v-model="searchQuery" placeholder="Cari kucing sesuai keinginan..." />
      </div>
    </div>

    <!-- Filter Panel -->
    <transition name="slide-fade">
      <div v-if="isFilterOpen" class="filter-panel">
        <div class="filter-header">
          <h4>
            <i class="fa-solid fa-filter"></i>
            Filter Pencarian
          </h4>
        </div>
        <div class="filter-content">
        <div class="filter-options">
          <div class="filter-group">
              <label class="filter-group-title">
                <i class="fa-solid fa-venus-mars"></i>
                Jenis Kelamin
              </label>
              <div class="filter-checkboxes">
                <label class="filter-checkbox-item">
                  <input 
                    type="checkbox" 
                    value="betina" 
                    v-model="selectedFilters.gender"
                    @change="applyFilters"
                  />
                  <span>Betina</span>
            </label>
                <label class="filter-checkbox-item">
                  <input 
                    type="checkbox" 
                    value="jantan" 
                    v-model="selectedFilters.gender"
                    @change="applyFilters"
                  />
                  <span>Jantan</span>
            </label>
              </div>
          </div>

          <div class="filter-group">
              <label class="filter-group-title">
                <i class="fa-solid fa-cat"></i>
                Ras Kucing
              </label>
              <div class="filter-checkboxes">
                <label class="filter-checkbox-item">
                  <input 
                    type="checkbox" 
                    value="persia" 
                    v-model="selectedFilters.ras"
                    @change="applyFilters"
                  />
                  <span>Persia</span>
            </label>
                <label class="filter-checkbox-item">
                  <input 
                    type="checkbox" 
                    value="british" 
                    v-model="selectedFilters.ras"
                    @change="applyFilters"
                  />
                  <span>British</span>
            </label>
                <label class="filter-checkbox-item">
                  <input 
                    type="checkbox" 
                    value="domestik" 
                    v-model="selectedFilters.ras"
                    @change="applyFilters"
                  />
                  <span>Domestik</span>
            </label>
              </div>
            </div>
          </div>
        </div>
        <div class="filter-footer">
          <button @click="clearFilters" class="btn-clear-filter">
            <i class="fa-solid fa-rotate-left"></i>
            Reset Filter
          </button>
        </div>
      </div>
    </transition>

    <!-- Grid Card -->
    <div class="adopsi-grid">
      <div v-for="cat in filteredCats" :key="cat.id" class="adopsi-card">
        <img :src="cat.gambar" :alt="'Foto ' + cat.nama" />
        <div class="adopsi-card-body">
          <h3>{{ cat.nama }}</h3>

          <div class="cat-info">
            <span
              ><i :class="cat.gender === 'betina' ? 'fa-solid fa-venus' : 'fa-solid fa-mars'"></i>
              {{ cat.gender }}</span
            >
            <span><i class="fa-solid fa-cat"></i> {{ cat.ras }}</span>
            <span><i class="fa-solid fa-heart-pulse"></i> {{ cat.kondisi }}</span>
            <span><i class="fa-solid fa-calendar-days"></i> {{ cat.umurTeks }}</span>
          </div>

          <div class="shelter-info">
            <img :src="cat.shelter.avatar" alt="Logo Shelter" class="shelter-logo" />
            <span>{{ cat.shelter.nama }}</span>
            <span class="location">
              <i class="fa-solid fa-map-marker-alt"></i> {{ cat.shelter.lokasi }}
            </span>
          </div>

          <p>{{ cat.deskripsi }}</p>
          <RouterLink :to="'/adopsi/' + cat.id" class="btn-adopt">Adopsi</RouterLink>
        </div>
      </div>

      <p v-if="!loading && !error && filteredCats.length === 0" style="grid-column: 1 / -1; text-align: center">
        Tidak ada kucing yang sesuai dengan filter.
      </p>
    </div>
  </main>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { RouterLink } from 'vue-router'
import { getCats } from '@/services/kucingService'

const isFilterOpen = ref(false)
const searchQuery = ref('')
const selectedFilters = ref({ gender: [], ras: [] })
const allCatsData = ref([])
const loading = ref(true)
const error = ref('')

onMounted(async () => {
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
  const q = searchQuery.value.toLowerCase()
  const { gender, ras } = selectedFilters.value
  return allCatsData.value.filter(
    (c) =>
      (!gender.length || gender.includes(c.gender)) &&
      (!ras.length || ras.includes(c.ras)) &&
      (c.nama.toLowerCase().includes(q) || c.deskripsi.toLowerCase().includes(q)),
  )
})

function toggleFilter() {
  isFilterOpen.value = !isFilterOpen.value
}
function showList() {
  isFilterOpen.value = false
}
function applyFilters() {}
function clearFilters() {
  selectedFilters.value = { gender: [], ras: [] }
  searchQuery.value = ''
}
</script>

<style scoped>
@import '@/assets/css/pages/adopsi.css';
</style>
