<script setup>
import kucing1 from '@/assets/images/landing/kucing1.png'
import kucing2 from '@/assets/images/landing/kucing2.png'
import kucing3 from '@/assets/images/landing/kucing3.png'
</script>

<template>
  <section class="am-why" id="tentang-kami">
    <div class="am-container">
      <div class="am-section-head">
        <span class="am-section-kicker">Mengapa AdoptMeow?</span>
        <h2 class="am-section-title">Satu ekosistem ramah untuk menyelamatkan dan merawat kucing.</h2>
        <p class="am-section-sub">
          Setiap laporan cepat, adopsi yang penuh komitmen, dan donasi transparan membantu lebih banyak kucing hidup aman dan sehat.
        </p>
      </div>

      <div class="am-bento">
        <article class="am-bento__card am-bento__card--featured">
          <div class="am-bento__media">
            <img :src="kucing2" alt="Kucing siap diadopsi dengan penuh kasih" />
          </div>
          <div class="am-bento__body">
            <span class="am-pill am-pill--success">Adopsi Bertanggung Jawab</span>
            <h3>Adopsi dengan hati &amp; kejelasan status</h3>
            <p>
              Jelajahi profil kucing lengkap dengan usia, ras, kondisi kesehatan, dan lokasi shelter. Ajukan formulir adopsi dan pantau proses peninjauan langsung dari akunmu.
            </p>
          </div>
        </article>

        <article class="am-bento__card am-bento__card--warm">
          <div class="am-bento__icon"><i class="fa-solid fa-camera"></i></div>
          <h3>Lapor Kucing Terlantar</h3>
          <p>Temukan kucing yang butuh pertolongan? Unggah foto, lokasi, dan kondisi agar shelter atau relawan terdekat bisa segera bertindak.</p>
          <img :src="kucing1" alt="Ilustrasi laporan kucing terlantar" class="am-bento__thumb" />
        </article>

        <article class="am-bento__card am-bento__card--sage">
          <div class="am-bento__icon"><i class="fa-solid fa-notes-medical"></i></div>
          <h3>Rawat &amp; Pengingat Harian</h3>
          <p>Catat jadwal makan, vaksin, dan kontrol dokter untuk kucing peliharaanmu dengan pengingat yang mudah dikelola.</p>
        </article>

        <article class="am-bento__card am-bento__card--plain">
          <div class="am-bento__icon"><i class="fa-solid fa-people-group"></i></div>
          <h3>Komunitas &amp; Poin Kebaikan</h3>
          <p>Setiap adopsi, laporan, dan donasi memberi poin kontribusi yang menumbuhkan budaya saling peduli sesama pecinta kucing.</p>
          <img :src="kucing3" alt="Komunitas pecinta kucing AdoptMeow" class="am-bento__thumb" />
        </article>
      </div>
    </div>
  </section>
</template>
