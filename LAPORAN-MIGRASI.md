# Laporan Migrasi AdoptMeow

## Harus Anda lakukan sebelum push

ZIP yang diterima tidak berisi `.git`, jadi `git ls-files` dan `git rm --cached` belum bisa dijalankan. Di folder repo Anda, setelah menyalin hasil ini:

```bash
rm "adoptmeow-kila (1).sql"          # sudah diganti adoptmeow.sql
sed -i 's/^DB_NAME=adoptmeow-kila/DB_NAME=adoptmeow/' backend/.env   # macOS: sed -i ''
git ls-files | grep -i "\.env"       # lihat .env yang ter-track
git rm --cached backend/.env         # file fisik tetap ada
git status                           # tinjau, belum push
git log --oneline -- backend/.env    # cek riwayat
```

`backend/.env` ada di dalam ZIP unduhan, jadi kemungkinan besar pernah ter-commit. `git rm --cached` **tidak menghapus riwayat**: jika repo sudah di GitHub, ganti password database yang ada di file itu (juga bila dipakai di tempat lain).

## Temuan nama

- Diganti: nama file SQL, nama database di header dump, `Shelter kila` (baris 341).
- Tidak diubah (meragukan): `README.md` memuat daftar anggota beserta NIM. Hapus sendiri bila repo akan publik.
- `adoptmeow.sql` masih memuat akun uji (`tes@123`) dan hash password bcrypt. Pertimbangkan menghapusnya.

## Skema lama dan ketidakcocokan model

Primary key: semua tabel `id_*` (lihat pemetaan di bawah; `user_point_total` memakai `id_user`). Foreign key lama: `adopsi` → shelter, jenis, kelamin, kondisi; `adopter`/`shelter` → user; `donasi` → shelter; `kucing` → adopter, jenis, kelamin, kondisi, sifat; aktivitas/pengingat → kucing; `lapor` → adopter, shelter, jenis, kelamin, kondisi; `pembayaran_donasi` → adopter, metode; `pengajuan_adopsi` → adopsi, adopter; history → user, poin. Kolom lengkap ada di `adoptmeow.sql`.

- `adopsiModel.js:5-12`: kolom `verifikasi`, `adopsi`, `kucing`, `k.foto` dan tabel `njenis_kucing` tidak ada.
- `shelterModel.js:6-9`: tabel `lokasi` dan kolom `id_lokasi` tidak ada.
- `PeringkatModel.js:13-14`: poin Adopsi dan Donasi tertukar (id 1 = Donasi).
- `pembayaran_donasi` tidak punya `id_donasi`, sehingga donasi tidak bisa dikaitkan ke kampanye.
- Trigger lama memakai `poin.jumlah_poin`, bukan nilai `poin` pada riwayat.

## Status fitur (sebelum → sesudah)

| Fitur | Sebelum | Sesudah |
|---|---|---|
| Adopsi | API (nama kucing `undefined`) | Supabase |
| Form Adopsi | hardcoded | tersimpan, status nyata |
| Donasi, Detail | API, endpoint `/donasi` tidak ada | Supabase |
| Pembayaran | hardcoded | simulasi tercatat |
| Lapor, Form Lapor | hardcoded / `console.log` | Supabase + Storage |
| Rawat Kucing | API baca saja | CRUD + tambah kucing + panduan |
| Peringkat | API | RPC Supabase |
| Profil | API, user id 1 | Supabase, unggah foto |
| Home | hardcoded | Supabase |
| Landing, Dark Mode | berjalan | tidak diubah |
| Chat | mock | demo di `useChat.js` (belum Realtime) |
| Auth user/shelter, Lupa Password | simulasi | Supabase Auth + halaman `/reset-password` |

Backend lama: tidak ada controller/route untuk donasi, adopsi, shelter, lapor, auth, dan chat. `authModel.js` tidak dipakai; `services/kucingService.js` mengimpor fungsi yang tidak ada.

## Bug (nomor baris merujuk kode asli)

**Kritis**
- `router/index.js:6`, `LoginUserView.vue:105`, `RegistrasiUserView.vue:145`: login palsu lewat `localStorage`, password apa pun diterima.
- `routes/userRoutes.js:12-35`, `rawatKucingRoutes.js:11`: tanpa autentikasi, siapa pun bisa membaca/mengubah profil orang lain.
- `AdopsiView.vue:169`: membaca `cat.headline` padahal API mengirim `nama`; pencarian crash.
- `FormAdopsiView.vue:148`, `PembayaranDonasiView.vue:265`: data hardcoded dengan kunci teks, ID dari API tidak pernah ketemu.

**Sedang**
- URL `http://localhost:3000` di Adopsi, Donasi, Detail, Rawat, Peringkat, Profil.
- `DonasiView.vue:63`, `PeringkatView.vue`: `await` tanpa penanganan error.
- `PeringkatView.vue:170`: ikon Adopsi/Donasi tertukar.
- `ProfilView.vue:270`, `RawatKucingView.vue:173`: fallback ke user 1.
- `LaporView.vue:161`, `FormLaporView.vue:197`, `HomeView.vue:176`: data tidak disimpan / palsu.
- `RawatKucingView.vue`: perubahan hilang saat refresh; `:284` edit aktivitas mengganti tanggal ke hari ini.
- `rawat.css:21`: path gambar salah (`image/` seharusnya `images/`).
- `ChatSidebar.vue:207`: error bila panel ditutup sebelum balasan datang.
- `LaporView.vue:259`: `@import` CDN ganda dapat menggagalkan pemuatan halaman.
- `server.js:22-31`: CORS hanya localhost; `server.js:56`: `PORT` tanpa nilai default.

**Ringan**
- `LoginShelterView.vue`: form tanpa handler. `PilihLoginView.vue`: tombol Shelter hanya `alert`.
- Validasi telepon, panjang password, dan ukuran file tidak ada.

SQL di model sudah parameterized; tidak ditemukan injeksi. Kolom `user.password` di dump berisi hash bcrypt, bukan plain text.

## Case-sensitivity dan aset

Tidak ditemukan salah huruf besar/kecil pada `import` atau path statis (termasuk `PilihanLogin.css`). Path rusak: `rawat.css` (diperbaiki) dan `/image/default-user.png` yang tidak ada (diganti `image_profile.png`). Nama file berspasi/kurung dibiarkan; pada uji lokal tidak ada yang perlu diubah.

Tidak ada gambar atau file kode lama yang dihapus. Kandidat yang tidak direferensikan (nilai dari database bisa merujuk `public/`, jadi periksa dulu):
- `src/assets/images/image/` (seluruh folder) dan salinan di `src/assets/images/{adopsi,donasi,peringkat}/` yang dobel dengan `public/image/` (kecuali `donasi/pembayaran/`).
- `src/assets/images/Lapor/`.
- `DashboardLayout.vue` (beserta `Header`, `SidebarAdopter`, `SidebarShelter` yang hanya dipakai olehnya; tautannya ke rute yang tidak ada), `AuthLayout.vue`, `DetailLaporModal.vue`. Sidebar yang aktif adalah `Sidebar.vue`.

## Pemetaan tabel

| MySQL | Supabase |
|---|---|
| user + adopter | `auth.users` + `profiles` |
| shelter | `shelter` (+ `terverifikasi`) |
| adopsi, pengajuan_adopsi | sama |
| donasi | `donasi` (+ `terkumpul`) |
| pembayaran_donasi | sama (+ `id_donasi`, `status`) |
| lapor, kucing, kucing_aktivitas, kucing_pengingat | sama |
| jenis_kucing, jenis_kelamin, kondisi_kucing, sifat_kucing, metode_pembayaran, poin | sama |
| user_point_history, user_point_total | sama, diisi trigger |
| (baru) | `panduan_rawat`, `peringkat_demo` |

## Sudah diuji

- `npm run build` berhasil.
- `schema.sql` dan `seed.sql` (dua kali) di PostgreSQL lokal dengan tiruan `auth`/`storage`; percobaan menaikkan role, menulis poin, dan mengubah total donasi ditolak.
- Halaman utama dibuka di Chromium dengan API tiruan.

**Belum diuji** di Supabase dan Vercel asli: email, unggah Storage, dan klik tiap tombol simpan di UI.

## Batasan

- Belum ada dashboard shelter. Persetujuan adopsi dan status laporan diubah lewat Table Editor.
- Donasi simulasi tetap memberi poin, jadi peringkat bisa dimanipulasi. Hapus baris `beri_poin` di `trg_donasi` bila tidak diinginkan.
- Peringkat (nama, foto) terbaca publik; riwayat poin dan laporan terbaca semua user login; foto di bucket bersifat publik.
- "Ingat Saya", pengaturan notifikasi, dan tombol kamera belum berfungsi.
- Instruksi Anda terpotong di Tahap 5 (setelah blok `vercel.json`). Kirim sisanya bila ada.
