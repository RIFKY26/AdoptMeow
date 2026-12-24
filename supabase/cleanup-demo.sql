-- ============================================================
-- AdoptMeow — Pembersihan Total Data Demo & Transaksi
-- Jalankan di Supabase SQL Editor. TIDAK mengubah skema inti,
-- trigger, RLS, maupun tabel referensi/master.
-- ============================================================

set search_path = public;

-- 1. Kosongkan 12 tabel konten/demo/transaksi sekaligus reset ID ke 1.
--    Tabel master/referensi (jenis_kelamin, jenis_kucing, kondisi_kucing,
--    sifat_kucing, metode_pembayaran, poin) TIDAK disentuh.
truncate table
  kucing_aktivitas,
  kucing_pengingat,
  kucing,
  pengajuan_adopsi,
  pembayaran_donasi,
  lapor,
  adopsi,
  donasi,
  shelter,
  user_point_history,
  user_point_total,
  peringkat_demo
restart identity;

-- 2. Pastikan tidak ada akun berstatus 'shelter' tanpa baris di tabel shelter.
update profiles
set role = 'adopter'
where role = 'shelter';

-- 3. (Opsional) Hapus komentar di bawah ini bila tips panduan juga ingin dikosongkan.
-- truncate table panduan_rawat restart identity;

-- 4. Verifikasi sisa baris di ke-12 tabel (semua harus bernilai 0).
select 'kucing_aktivitas' as tabel, count(*) as sisa from kucing_aktivitas
union all select 'kucing_pengingat', count(*) from kucing_pengingat
union all select 'kucing', count(*) from kucing
union all select 'pengajuan_adopsi', count(*) from pengajuan_adopsi
union all select 'pembayaran_donasi', count(*) from pembayaran_donasi
union all select 'lapor', count(*) from lapor
union all select 'adopsi', count(*) from adopsi
union all select 'donasi', count(*) from donasi
union all select 'shelter', count(*) from shelter
union all select 'user_point_history', count(*) from user_point_history
union all select 'user_point_total', count(*) from user_point_total
union all select 'peringkat_demo', count(*) from peringkat_demo;
