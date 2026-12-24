<script setup>
const steps = [
  {
    num: '01',
    icon: 'fa-solid fa-flag',
    title: 'Lapor',
    desc: 'Unggah foto, lokasi, dan kondisi kucing terlantar yang kamu temui.',
  },
  {
    num: '02',
    icon: 'fa-solid fa-shield-heart',
    title: 'Penyelamatan Shelter',
    desc: 'Mitra shelter terverifikasi menindaklanjuti laporan dan merawat kucing.',
  },
  {
    num: '03',
    icon: 'fa-solid fa-paw',
    title: 'Adopsi',
    desc: 'Calon adopter memilih sahabat berbulu dan mengajukan formulir kesiapan.',
  },
  {
    num: '04',
    icon: 'fa-solid fa-notes-medical',
    title: 'Perawatan',
    desc: 'Kelola pengingat makan, vaksin, dan aktivitas harian di menu Rawat Kucing.',
  },
]
</script>

<template>
  <section class="am-how" id="panduan">
    <div class="am-container">
      <div class="am-section-head am-section-head--center">
        <span class="am-section-kicker">Cara Kerja</span>
        <h2 class="am-section-title">Empat langkah sederhana menuju rumah baru.</h2>
      </div>

      <div class="am-steps">
        <article v-for="(step, idx) in steps" :key="step.num" class="am-step">
          <div class="am-step__top">
            <span class="am-step__num tabular-nums">{{ step.num }}</span>
            <span class="am-step__icon"><i :class="step.icon"></i></span>
            <span v-if="idx < steps.length - 1" class="am-step__line" aria-hidden="true"></span>
          </div>
          <h3>{{ step.title }}</h3>
          <p>{{ step.desc }}</p>
        </article>
      </div>
    </div>
  </section>
</template>
