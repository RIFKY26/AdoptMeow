# AdoptMeow (Web + Mobile + Supabase)

AdoptMeow adalah platform adopsi kucing, donasi, laporan kucing terlantar, perawatan kucing, dan papan peringkat kebaikan yang kini terhubung ke **1 backend Supabase yang sama** untuk aplikasi **Web (Vue 3 + Vite)** dan **Mobile (Expo / React Native Web)**.

## Arsitektur

```text
AdoptMeow/
├── src/                  # Web utama (Vue 3 + Vite + Pinia) -> deploy ke Vercel
├── public/               # Aset statis web
├── supabase/
│   ├── schema.sql        # Skema PostgreSQL, RLS, trigger poin, RPC & bucket Storage
│   └── seed.sql          # Data awal/demo
├── mobile/               # Aplikasi Mobile (Expo SDK 54 / React Native Web)
│   ├── lib/supabase.ts   # Client Supabase SSR-safe (iOS, Android, Web)
│   ├── contexts/         # AuthContext sinkron dengan profiles & roles
│   ├── services/         # Layer query/RPC/Storage sinkron dengan web
│   └── app/              # Expo Router (Auth, 5 Tab utama, Detail/Form, Rawat, Peringkat)
├── backend/              # Arsip backend lama (tidak dipakai / tidak di-build)
└── vercel.json           # Rewrite SPA untuk deploy web di Vercel
```

> `package.json` web di root dan `mobile/package.json` sengaja dipisahkan agar build Vercel untuk web Vue tidak bentrok dengan Expo.

## Fitur Utama

- **Auth (Adopter & Shelter):** Registrasi, Login, Lupa Password melalui Supabase Auth. Akun baru otomatis berstatus `adopter`; pengajuan `shelter` diverifikasi admin lewat SQL Editor (`select verifikasi_shelter('email@contoh.com');`).
- **Adopsi:** Daftar & detail kucing siap adopsi, pencarian/filter ras, serta form pengajuan adopsi yang tersimpan di `pengajuan_adopsi`.
- **Donasi (Simulasi/Demo):** Daftar & detail kampanye, daftar donatur (`get_donatur`), dan simulasi pembayaran (`status = 'simulasi'`). Tidak ada pemotongan saldo nyata.
- **Lapor Kucing Terlantar:** Daftar laporan (khusus user login sesuai RLS), hapus laporan milik sendiri yang masih `Menunggu Tindakan`, dan buat laporan baru dengan unggah foto ke bucket Storage `adoptmeow-images`.
- **Rawat Kucing:** Kelola kucing peliharaan, pengingat perawatan, aktivitas, dan panduan rawat publik (`panduan_rawat`).
- **Peringkat & Poin:** Papan peringkat publik via RPC `get_peringkat()` dengan poin otomatis dari trigger (`Donasi: 50`, `Lapor: 100`, `Adopsi: 150`).
- **Profil:** Statistik poin/aktivitas, edit data diri, dan unggah foto profil ke Supabase Storage.

## Persiapan Supabase (1x untuk Web & Mobile)

1. Buat project di [Supabase](https://supabase.com/).
2. Buka **SQL Editor**, jalankan seluruh isi `supabase/schema.sql`, lalu jalankan `supabase/seed.sql`.
3. Ambil **Project URL** dan **Public anon key** dari **Settings > API** (jangan pernah gunakan `service_role` key di frontend maupun mobile).
4. Di **Authentication > URL Configuration**, isi Site URL dengan domain Vercel dan tambahkan Redirect URLs `https://DOMAIN/**` serta `http://localhost:5173/**`.

## Menjalankan Web (Vue + Vite)

```bash
cp .env.example .env
# Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY

npm install
npm run dev
```

Build produksi / Vercel:
- Root directory: `./`
- Build command: `npm run build`
- Output directory: `dist`
- Environment variables di Vercel: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`

## Menjalankan Mobile (Expo Go / React Native Web)

```bash
cd mobile
cp .env.example .env
# Isi EXPO_PUBLIC_SUPABASE_URL dan EXPO_PUBLIC_SUPABASE_ANON_KEY

npm install

# Expo Go (Android / iOS)
npx expo start

# React Native Web (browser)
npx expo start --web
```

Export web statis mobile:
```bash
cd mobile
npx expo export --platform web
```

## Keamanan

- Jangan pernah meng-commit `.env`, `backend/.env`, atau `mobile/.env`.
- Jangan gunakan `service_role` key di kode klien mana pun.
- Bucket Storage `adoptmeow-images` membatasi unggah & hapus hanya di folder `<uid>/...` milik user yang login.

## Tim (Referensi Proyek)

- Shakila Aulia Nurrul Rohman (2403086)
- Nisrina Safinatunnajah (2410093)
- Rifky Fadhillah Akbar (2401248)
- Rafi Subqhi Nuraziz (2408678)
