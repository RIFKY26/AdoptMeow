<script setup>
const partners = [
  { name: 'Rumah Kucing BDG', city: 'Bandung' },
  { name: 'Meow Shelter', city: 'Jakarta' },
  { name: 'Paw Friends', city: 'Yogyakarta' },
  { name: 'Komunitas Peduli Anabul', city: 'Surabaya' },
]
</script>

<template>
  <section class="am-partners">
    <div class="am-container">
      <p class="am-partners__label">Terhubung bersama komunitas &amp; shelter peduli kucing</p>
      <div class="am-partners__grid">
        <div v-for="p in partners" :key="p.name" class="am-partner-chip">
          <i class="fa-solid fa-house-chimney"></i>
          <div>
            <strong>{{ p.name }}</strong>
            <span>{{ p.city }}</span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
