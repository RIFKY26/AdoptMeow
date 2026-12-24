# AdoptMeow

**AdoptMeow** adalah platform penyelamatan, pelaporan, adopsi, donasi, dan perawatan kucing berbasis **Web & Mobile** dengan arsitektur **3 peran (Adopter, Shelter, dan Admin)** yang terhubung ke satu backend **Supabase**.

![Vue 3](https://img.shields.io/badge/Vue-3.5-4FC08D?style=for-the-badge&logo=vue.js&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-7.1-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Pinia](https://img.shields.io/badge/Pinia-3.0-FFD859?style=for-the-badge&logo=pinia&logoColor=black)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL_%26_Auth-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)
![Expo](https://img.shields.io/badge/Mobile-Expo_SDK_54-000020?style=for-the-badge&logo=expo&logoColor=white)

---

## Daftar Isi

- [Teknologi yang Digunakan](#teknologi-yang-digunakan)
- [Akun Demo & Cara Login](#akun-demo--cara-login)
- [Cara Kerja Ketiga Peran](#cara-kerja-ketiga-peran)
- [Alur Sistem (End-to-End)](#alur-sistem-end-to-end)
- [Menjalankan Secara Lokal](#menjalankan-secara-lokal)
- [Setup Supabase & Migrasi SQL](#setup-supabase--migrasi-sql)
- [Struktur Proyek](#struktur-proyek)

---

## Teknologi yang Digunakan

| Bagian | Teknologi |
| :--- | :--- |
| **Frontend Web** | Vue 3 (`^3.5.22`), Vue Router (`^4.6.3`), Pinia (`^3.0.3`), Vite (`^7.1.11`) |
| **Mobile App** | Expo SDK 54, React Native 0.81, Expo Router, TypeScript |
| **Backend & Database** | Supabase (PostgreSQL, Row Level Security / RLS, Database Triggers, RPC) |
| **Autentikasi** | Supabase Auth (Email & Password, Redirect URL, Role-based Guard) |
| **Storage** | Supabase Storage (Bucket publik `adoptmeow-images` & bucket privat `shelter-verifications`) |
| **Real-time** | Supabase Realtime (`postgres_changes` untuk fitur Chat dua arah) |
| **Deployment** | Vercel (Web SPA dengan `vercel.json`) |

---

## Akun Demo & Cara Login

Untuk mencoba langsung seluruh fitur **tanpa perlu membuat akun baru**, gunakan akun demo berikut di halaman login:

| Peran | Halaman Login | Email | Password |
| :--- | :--- | :--- | :--- |
| **Adopter** | `/auth` → **Lanjutkan sebagai Adopter** (`/login-user`) | `rifkyfadhillahakbara@gmail.com` | `fadil123` |
| **Shelter** | `/auth` → **Lanjutkan sebagai Shelter** (`/login-shelter`) | `rifkyfadhillahakbar@gmail.com` | `fadil123` |
| **Admin** | `/auth` → **Masuk sebagai Admin** (`/login-admin`) | `rifkyfadhillahakbar+admin@gmail.com` | `admin123` |

> **Catatan:** Akun **Admin** tidak memiliki halaman registrasi publik. Jika akun non-admin mencoba masuk lewat `/login-admin`, sistem otomatis menolak akses dan melakukan logout.

---

## Cara Kerja Ketiga Peran

### 1. Adopter (Pecinta Kucing)
* **Beranda (`/app/home`):** Melihat ringkasan KPI poin (*Adopsi*, *Lapor*, *Donasi*), banner utama, dan aktivitas kucing peliharaan.
* **Lapor Kucing (`/lapor` & `/form-lapor`):** Melaporkan kucing terlantar lengkap dengan foto yang diunggah ke Supabase Storage (`+100 poin`).
* **Adopsi (`/adopsi` & `/adopsi/:id`):** Mencari dan memfilter kucing siap adopsi, melihat spesifikasi lengkap (ras, gender, usia, kondisi), lalu mengisi formulir pengajuan adopsi (`+150 poin` saat disetujui shelter).
* **Donasi (`/donasi`, `/donasi/:id`, `/pembayaran/:id`):** Memilih kampanye donasi shelter dan melakukan simulasi pembayaran via QRIS, Transfer Bank, atau E-Wallet (`+50 poin`).
* **Peringkat (`/peringkat`):** Melihat papan peringkat publik berdasarkan total poin kebaikan via RPC `get_peringkat()`.
* **Rawat Kucing (`/rawat-kucing`):** Mengelola data kucing peliharaan, pengingat jadwal harian, aktivitas, dan panduan perawatan.
* **Chat Real-time & Profil (`/profil`):** Menghubungi shelter secara langsung via Supabase Realtime, mengedit profil, serta melihat riwayat poin.

### 2. Shelter / Komunitas
* **Verifikasi 2 Tahap (`/shelter-menunggu`):** Shelter baru melewati konfirmasi email dan unggah bukti tempat/dokumen pendukung ke bucket privat `shelter-verifications` sebelum disetujui admin. Halaman ini memiliki layout penuh dengan status (*Menunggu Tinjauan*, *Ditolak dengan alasan admin*, atau *Disetujui*).
* **Dashboard Shelter (`/app/home`):** Menampilkan ringkasan kucing siap adopsi, pengajuan masuk, kampanye donasi aktif, total dana terkumpul, dan laporan terbaru.
* **Kelola Adopsi (`/adopsi`):** CRUD katalog kucing adopsi serta meninjau pengajuan masuk (*Setujui* atau *Tolak*).
* **Kelola Donasi (`/donasi`):** CRUD kampanye penggalangan dana shelter.
* **Laporan Masuk (`/lapor`):** Memantau laporan kucing terlantar dari adopter dan memperbarui status penyelamatan (*Sudah Diselamatkan*).
* **Profil Shelter (`/profil`) & Chat:** Memperbarui informasi shelter dan berkomunikasi dua arah dengan adopter.

### 3. Admin (Pengelola Platform)
* **Panel Verifikasi Shelter (`/admin`):** Melihat 3 kartu KPI (*Menunggu Verifikasi*, *Shelter Terverifikasi*, *Ditolak*), filter tab, serta pencarian pengajuan berdasarkan nama, email, atau lokasi.
* **Review Bukti Privat:** Memeriksa foto bukti/dokumen shelter secara aman melalui `createSignedUrl` (kedaluwarsa otomatis), tautan media sosial/Maps, serta tombol WhatsApp.
* **Keputusan Moderasi:** Menyetujui shelter (`setujui`), menolak pengajuan dengan catatan alasan wajib (`tolak`), atau mencabut status verifikasi (`cabut`).

---

## Alur Sistem (End-to-End)

```mermaid
flowchart LR
    A[Pengguna Baru] --> B{Pilih Peran}
    B -->|Adopter| C[Beranda /app/home]
    C --> D[Lapor / Adopsi / Donasi / Rawat Kucing]
    D --> E[Chat Real-time dengan Shelter]

    B -->|Shelter| F[Halaman /shelter-menunggu]
    F --> G[Unggah Bukti ke Bucket Privat]
    G --> H[Admin Review di /admin]
    H -->|Disetujui| I[Dashboard Shelter Terverifikasi]
    H -->|Ditolak + Alasan| F
    I --> E
```

---

## Menjalankan Secara Lokal

### Web (Vue 3 + Vite)

```bash
# 1. Clone repository
git clone [https://github.com/RIFKY26/AdoptMeowcoba.git](https://github.com/RIFKY26/AdoptMeowcoba.git)
cd AdoptMeowcoba

# 2. Install dependency
npm install

# 3. Buat file .env di root proyek
# VITE_SUPABASE_URL=[https://PROJECT-REF.supabase.co](https://PROJECT-REF.supabase.co)
# VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY

# 4. Jalankan server development
npm run dev
```

Build untuk produksi:

```bash
npm run build
```

### Mobile (Expo Go / React Native Web)

```bash
cd mobile
npm install
# Isi .env dengan EXPO_PUBLIC_SUPABASE_URL & EXPO_PUBLIC_SUPABASE_ANON_KEY
npx expo start        # Expo Go (Android / iOS)
npx expo start --web  # Browser
```

---

## Setup Supabase & Migrasi SQL

Jalankan file SQL berikut secara berurutan di **Supabase SQL Editor**:

1. `supabase/schema.sql` — Skema tabel inti, RLS, trigger poin, RPC, dan bucket publik `adoptmeow-images`.
2. `supabase/seed-referensi.sql` — Data referensi wajib (ras, gender, kondisi, metode pembayaran, poin, panduan rawat).
3. `supabase/chat-migration.sql` — Tabel `chat_conversations`, `chat_messages`, RLS, dan aktivasi Supabase Realtime.
4. `supabase/admin-verification-migration.sql` — Kolom verifikasi shelter, helper `public.is_admin()`, RPC review admin, dan bucket privat `shelter-verifications`.

*(Opsional)* Untuk mempromosikan akun menjadi Admin:

```sql
update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'EMAIL_ADMIN_KAMU');
```

---

## Struktur Proyek

<details>
<summary>Lihat struktur folder</summary>

```text
AdoptMeowcoba/
├── src/
│   ├── assets/          # CSS, gambar, & banner beranda
│   ├── components/      # Sidebar, Chat, Avatar Paw, komponen Landing & Shelter
│   ├── composables/     # useChat.js (Realtime) & useDarkMode.js
│   ├── lib/             # Konfigurasi Supabase client (supabase.js)
│   ├── router/          # Konfigurasi route & role-based guard
│   ├── services/        # Query API, RPC, & Storage helper
│   ├── stores/          # Pinia auth store
│   └── views/           # Halaman publik, Adopter, Shelter, & Admin
├── mobile/              # Aplikasi mobile (Expo SDK 54 / React Native Web)
├── supabase/            # Skema SQL & file migrasi
├── public/              # Aset statis publik
├── backend/             # Arsip backend lama (tidak dipakai / tidak di-build)
├── package.json
└── vercel.json          # Konfigurasi rewrite SPA Vercel
```

</details>

---