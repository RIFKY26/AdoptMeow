-- ARSIP: File ini memuat data demo lama (shelter, adopsi, donasi, lapor).
-- Untuk database bersih tanpa data demo, gunakan supabase/seed-referensi.sql.
-- Data demo AdoptMeow. Jalankan setelah schema.sql (aman dijalankan ulang).
set search_path = public;
insert into jenis_kelamin values (1,'Jantan'),(2,'Betina') on conflict do nothing;
insert into jenis_kucing values (1,'Domestik'),(2,'Persia'),(3,'Anggora'),(4,'Siam'),(5,'British') on conflict do nothing;
insert into kondisi_kucing values (1,'Sehat'),(2,'Sakit'),(3,'Terluka'),(4,'Dalam Perawatan') on conflict do nothing;
insert into sifat_kucing values (1,'Manja'),(2,'Galak'),(3,'Pemalas'),(4,'Aktif'),(5,'Penakut'),(6,'Kalem'),(7,'Cuek'),(8,'Cerdas'),(9,'Berisik') on conflict do nothing;
insert into metode_pembayaran values (1,'Transfer Bank'),(2,'E-Wallet'),(3,'QRIS') on conflict do nothing;
insert into poin values (1,'Donasi',50),(2,'Adopsi',150),(3,'Lapor',100) on conflict do nothing;

insert into shelter (id_shelter, nama_shelter, bio, phone, lokasi, foto, terverifikasi) values
 (1,'Rumah Kucing BDG','Shelter demo','080000000001','Bandung','/image/adopsi/image.png',true),
 (2,'Meow Shelter','Shelter demo','080000000002','Jakarta','/image/adopsi/image.png',true),
 (3,'Paw Friends','Shelter demo','080000000003','Yogyakarta','/image/donasi/image.png',true)
on conflict do nothing;

insert into adopsi (id_adopsi,id_shelter,headline,lokasi,informasi,jenis_kucing,jenis_kelamin,kondisi_kucing,usia,foto_adopsi) values
 (1,1,'Mochi','Bandung','Kucing cantik, sehat, dan bersih. Cocok untuk sahabat baru di rumah.',2,2,1,1,'/image/adopsi/kucing 1.png'),
 (2,2,'Leo','Jakarta','Sangat aktif dan suka bermain. Mencari rumah yang bisa mengajaknya bermain.',5,1,1,2,'/image/adopsi/kucing 2.png'),
 (3,3,'Kiko','Yogyakarta','Mandiri dan suka menjelajah.',1,1,1,1,'/image/adopsi/kucing 3.png')
on conflict do nothing;

insert into donasi (id_donasi,id_shelter,headline,deskripsi,target_donasi,terkumpul,foto_donasi) values
 (1,1,'Bantu Pakan & Perawatan Kucing Jalanan','Pakan bulanan dan perawatan dasar untuk kucing jalanan.',5000000,1750000,'/image/donasi/Rectangle 23853 (1).png'),
 (2,2,'Rawat Kucing Sakit Terlantar','Biaya dokter, obat, dan rawat inap.',5000000,4200000,'/image/donasi/Rectangle 23853.png')
on conflict do nothing;

insert into lapor (id_lapor,jenis_kucing,jenis_kelamin,kondisi_kucing,usia,id_shelter,headline,lokasi,deskripsi,status_lapor,foto_lapor) values
 (1,5,2,1,1,1,'Kucing Terlantar di Taman Kota','Bandung','Kucing sudah ditemukan dan berada dalam perawatan shelter.','Sudah Diselamatkan','/image/adopsi/kucing 1.png'),
 (2,1,1,2,0,null,'Anak Kucing Tersesat di Gang Sempit','Jakarta','Tampak lemas dan membutuhkan pertolongan segera.','Menunggu Tindakan','/image/adopsi/kucing 2.png'),
 (3,2,1,3,2,2,'Kucing Terluka di Dekat Pasar','Jakarta','Pincang pada kaki belakang, sedang ditangani relawan shelter.','Dalam Penanganan','/image/adopsi/kucing 3.png')
on conflict do nothing;

-- Data peringkat_demo sengaja dikosongkan agar leaderboard menampilkan kontributor asli.
-- Gunakan supabase/cleanup-demo.sql bila data demo lama sudah terlanjur masuk.

insert into panduan_rawat (judul,isi) values
 ('Makan & minum','Beri pakan sesuai usia 2-3 kali sehari dan sediakan air bersih.'),
 ('Vaksinasi','Konsultasikan jadwal vaksin dan obat cacing dengan dokter hewan.'),
 ('Kebersihan','Bersihkan kotak pasir setiap hari dan sisir bulu secara rutin.')
on conflict do nothing;

select setval(pg_get_serial_sequence(t, c), 100) from (values
 ('jenis_kelamin','id_jenis_kelamin'),('jenis_kucing','id_jenis_kucing'),('kondisi_kucing','id_kondisi_kucing'),('sifat_kucing','id_sifat'),
 ('metode_pembayaran','id_metode'),('poin','id_poin'),('shelter','id_shelter'),('adopsi','id_adopsi'),('donasi','id_donasi'),('lapor','id_lapor'),('peringkat_demo','id')) v(t,c);
