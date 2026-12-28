# v1.3.5 · Modul kartu dan audit kompatibilitas

[Buka permainan](dist/LOTR-Dark-of-Mirkwood.html) · [Roadmap](ROADMAP-2.0.md) · [Acuan v1.3.4](https://github.com/kampretopalso/lotr-lcg/commit/2e458a1fb0b233218d2691d5153ff92f0a796bc8)

## Dampak bagi pemain

Solo dan kooperatif tetap memakai 189 cetakan aktif, lima skenario dan format jurnal yang sama. Bab baru memakai aturan 15 seperti v1.3.4. Bab yang dimuat meneruskan versi aturan yang tercatat. Jika penyimpanan browser berbeda saat berganti berkas, pilih **Simpan / Muat → Ekspor** di versi asal. Di versi baru, pilih **Impor jurnal → Simpan salinan**.

Tidak ada perubahan aturan, urutan pilihan atau isi dek yang disengaja. Perubahan yang terlihat adalah nomor versi dan ukuran HTML. Dwarves of Durin masih berstatus pratinjau.

## Lokasi efek

| Bagian | Tanggung jawab |
|---|---|
| [Daftar pemicu](src/engine/card-hooks.ts) dan [modul kartu](src/cards/index.js) | Mencari efek dari indeks kartu dan waktu pemicu. Menolak pendaftaran ganda dalam mode dan waktu yang sama. |
| [Core Set](src/cards/core) | Aksi, peristiwa, sekutu, sasaran, pertemuan, perjalanan, misi, respons, pertempuran, kartu yang meninggalkan meja dan bayangan. |
| [The Dark of Mirkwood](src/cards/mirkwood) | Efek khas The Oath dan The Caves of Nibin-Dûm, serta aturan Mirkwood Paths, bantuan dan beban. |
| [Urutan efek](src/cards/timing.js) | Pemicu bersama saat akhir pertempuran, akhir ronde dan penyelesaian bayangan. |
| [Mesin sesi v1.3.5](https://github.com/kampretopalso/lotr-lcg/blob/e0b32eb8a59a7127f758bfc57b207457c10f961d/engine.js) dan [perhitungan](src/engine/statistics.ts) | Mengatur giliran, menyediakan keadaan meja, membuka kesempatan respons dan menghitung statistik. Sejumlah pengecualian yang berkaitan langsung dengan pembayaran, larangan, kemenangan dan simpanan lama tetap berada di lapisan ini. |

Lima kelompok pemicu terdaftar meliputi masuk meja, memainkan peristiwa, membuka kartu, menggunakan aksi dan menyelesaikan bayangan. Ada 114 pasangan kartu dan pemicu solo serta 115 kooperatif. Selisihnya berasal dari aksi **Wandering Took** yang membutuhkan pemain lain. Satu kartu dapat mempunyai beberapa pemicu. Efek berkelanjutan dan respons fase dihitung terpisah.

Untuk menambah kartu, cocokkan identitas cetak dengan katalog, lalu pilih indeks yang dipakai saat bermain. Cetakan ulang dengan aturan sama memakai indeks efek yang sama. Daftarkan pemicu pada modul produknya dan uji kedua mode, termasuk saat efek dibatalkan atau sasarannya sudah pergi. Daftar fungsi tetap sama selama sesi. Fungsi menerima meja yang sedang berjalan agar simulasi dan permainan di layar tidak berbagi keadaan.

Mesin inti dan pendaftaran pemicu memakai TypeScript ketat. Modul efek memakai JavaScript dengan [pemeriksaan tipe](https://github.com/kampretopalso/lotr-lcg/blob/e0b32eb8a59a7127f758bfc57b207457c10f961d/tsconfig.cards.json). [Proses build](scripts/engine-source.cjs) menyatukan keduanya untuk simulasi dan HTML offline.

## Hasil pengujian

- `npm test` menjalankan 31 pemeriksaan termasuk lima skenario, kampanye inti, mini-kampanye, Mirkwood Paths, latihan, pengaturan suara dan gerak, serta 431 pemulihan dari v0.9, v1.0, v1.1 dan v1.2.
- [Uji modul](tests/card-modules.cjs) memeriksa cakupan pemicu, cetakan ulang, kartu unik setelah perpindahan kendali dan pelepasan perlengkapan, serta putaran pemain saat sebagian peserta tereliminasi.
- [Pembanding v1.3](tests/parity.cjs) memeriksa tujuh kemenangan dan 1.067 keputusan. Sebanyak 35 jurnal dipindahkan di tengah bab dari v1.3 hingga v1.3.4. Uji membedakan aturan 14 dan 15 sesuai versi asal permainan Standar. Berkas acuan tetap sama.
- Uji Chrome offline memakai profil terpisah. Ekspor v1.3.4 untuk 1–4 pemain dimuat kembali melalui menu jurnal. Urutan kartu, tangan dan pilihan tertunda cocok, dan tangan kooperatif tetap terkunci. Chrome berhasil membaca 138 ilustrasi WebP dan 32 berkas MP3. Pemeriksaan media ini menguji penguraian berkas, tanpa menilai kualitas suara secara subjektif.

### Bab V · The Caves of Nibin-Dûm

| Tim | Mudah · keputusan / ronde | Standar · keputusan / ronde | Pergantian dengan layar tertutup di Standar | Ukuran layar uji Standar |
|---|---:|---:|---:|---|
| 2 pemain | 368 / 8 | 388 / 7 | 166 | 390 × 844 |
| 3 pemain | 648 / 9 | 583 / 8 | 266 | 1024 × 768 |
| 4 pemain | 880 / 10 | 788 / 8 | 391 | 1366 × 768 |

Keenam rekaman selesai dengan kemenangan. Di Chrome, ketiga tim memainkan ulang kampanye Standar, memuat ulang setiap tahap bab V dan menuntaskan bab tersebut melalui aksi antarmuka. Layar hasil dan jurnal muat dalam lebar masing-masing. Ukuran layar disimulasikan di Chrome desktop. Safari, Firefox dan perangkat fisik belum diuji dalam audit ini.

## Performa

[Audit mesin](scripts/audit-135.cjs) membandingkan HTML dari commit v1.3.4 dengan hasil build lokal. Setiap putaran mencakup satu permainan solo Mudah bab I dengan aturan lama dan tiga kampanye Standar lima bab untuk tim 2–4 pemain. Keduanya menghasilkan 16 kemenangan. Pada 4.993 keputusan, ringkasan keadaan kartu, urutan dek dan tangan, pemain, ancaman, kemajuan, pilihan serta hasil cocok. Kesamaan ini berlaku untuk jalur yang diuji.

Audit diulang tiga kali di Node.js v26.7.0. Setiap uji diawali lima putaran pemanasan, kemudian kedua versi diukur bergantian sebanyak 20 kali per versi. Waktu mencakup pemutaran ulang seluruh 16 permainan per putaran. Penghitungan ringkasan, gambar, audio dan waktu buka browser berada di luar pengukuran.

| Uji | Median v1.3.4 | Median v1.3.5 | Persentil ke-95 v1.3.4 | Persentil ke-95 v1.3.5 |
|---|---:|---:|---:|---:|
| 1 | 82,19 ms | 75,79 ms | 94,62 ms | 96,77 ms |
| 2 | 76,09 ms | 67,61 ms | 99,31 ms | 78,13 ms |
| 3 | 66,14 ms | 61,02 ms | 72,69 ms | 65,80 ms |

Median turun sekitar 8–11% dalam ketiga uji. Persentil ke-95 naik 2,15 ms di uji pertama dan turun di dua uji berikutnya. HTML bertambah 46.735 byte (0,17%), dari 27.908.364 ke 27.955.099 byte.

Pemeriksaan kartu unik memakai nama cetak yang sudah dinormalisasi. Kartu biasa melewati pencarian duplikat. Daftar karakter dan perlengkapan tetap dibaca dari meja saat ini. Perhitungan bonus dan rotasi pemain juga mengurangi pembuatan daftar sementara. Waktu dapat berubah mengikuti beban komputer.

## Mengulang audit

Gunakan repositori dengan riwayat v1.3 sampai v1.3.4. Jalankan perintah berikut dari folder proyek. Pengujian Chrome di atas dilakukan terpisah dari rangkaian Node.js.

```sh
npm ci
npm test
node tests/parity.cjs --verify-v13
node tests/parity.cjs --verify-journals
node scripts/audit-135.cjs
```
