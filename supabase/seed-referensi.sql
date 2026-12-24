-- ============================================================
-- AdoptMeow — Seed Tabel Referensi Saja (TANPA Data Demo)
-- Jalankan setelah schema.sql (atau setelah cleanup-demo.sql).
-- Aman dijalankan ulang (on conflict do nothing).
-- ============================================================

set search_path = public;

-- 1. Jenis Kelamin
insert into jenis_kelamin (id_jenis_kelamin, jenis_kelamin) values
  (1, 'Jantan'),
  (2, 'Betina')
on conflict do nothing;

-- 2. Jenis / Ras Kucing
insert into jenis_kucing (id_jenis_kucing, jenis_kucing) values
  (1, 'Domestik'),
  (2, 'Persia'),
  (3, 'Anggora'),
  (4, 'Siam'),
  (5, 'British')
on conflict do nothing;

-- 3. Kondisi Kucing
insert into kondisi_kucing (id_kondisi_kucing, kondisi_kucing) values
  (1, 'Sehat'),
  (2, 'Sakit'),
  (3, 'Terluka'),
  (4, 'Dalam Perawatan')
on conflict do nothing;

-- 4. Sifat Kucing
insert into sifat_kucing (id_sifat, sifat) values
  (1, 'Manja'),
  (2, 'Galak'),
  (3, 'Pemalas'),
  (4, 'Aktif'),
  (5, 'Penakut'),
  (6, 'Kalem'),
  (7, 'Cuek'),
  (8, 'Cerdas'),
  (9, 'Berisik')
on conflict do nothing;

-- 5. Metode Pembayaran
insert into metode_pembayaran (id_metode, metode_pembayaran) values
  (1, 'Transfer Bank'),
  (2, 'E-Wallet'),
  (3, 'QRIS')
on conflict do nothing;

-- 6. Poin (ID 1, 2, 3 WAJIB tetap sama karena dibaca trigger beri_poin() di schema.sql)
insert into poin (id_poin, nama_poin, jumlah_poin) values
  (1, 'Donasi', 50),
  (2, 'Adopsi', 150),
  (3, 'Lapor', 100)
on conflict do nothing;

-- 7. Panduan Rawat Kucing (opsional — beri komentar bila ingin dikosongkan)
insert into panduan_rawat (judul, isi) values
  ('Makan & minum', 'Beri pakan sesuai usia 2-3 kali sehari dan sediakan air bersih.'),
  ('Vaksinasi', 'Konsultasikan jadwal vaksin dan obat cacing dengan dokter hewan.'),
  ('Kebersihan', 'Bersihkan kotak pasir setiap hari dan sisir bulu secara rutin.')
on conflict do nothing;

-- 8. Sinkronkan sequence ke nilai MAX (aman bila tabel kosong)
select setval(
  pg_get_serial_sequence('jenis_kelamin', 'id_jenis_kelamin'),
  coalesce((select max(id_jenis_kelamin) from jenis_kelamin), 1),
  (select count(*) > 0 from jenis_kelamin)
);
select setval(
  pg_get_serial_sequence('jenis_kucing', 'id_jenis_kucing'),
  coalesce((select max(id_jenis_kucing) from jenis_kucing), 1),
  (select count(*) > 0 from jenis_kucing)
);
select setval(
  pg_get_serial_sequence('kondisi_kucing', 'id_kondisi_kucing'),
  coalesce((select max(id_kondisi_kucing) from kondisi_kucing), 1),
  (select count(*) > 0 from kondisi_kucing)
);
select setval(
  pg_get_serial_sequence('sifat_kucing', 'id_sifat'),
  coalesce((select max(id_sifat) from sifat_kucing), 1),
  (select count(*) > 0 from sifat_kucing)
);
select setval(
  pg_get_serial_sequence('metode_pembayaran', 'id_metode'),
  coalesce((select max(id_metode) from metode_pembayaran), 1),
  (select count(*) > 0 from metode_pembayaran)
);
select setval(
  pg_get_serial_sequence('poin', 'id_poin'),
  coalesce((select max(id_poin) from poin), 1),
  (select count(*) > 0 from poin)
);
select setval(
  pg_get_serial_sequence('panduan_rawat', 'id'),
  coalesce((select max(id) from panduan_rawat), 1),
  (select count(*) > 0 from panduan_rawat)
);
