# v1.3.6 · Migrasi mesin permainan ke TypeScript

[Mainkan versi offline](dist/LOTR-Dark-of-Mirkwood.html) · [Acuan v1.3.5](https://github.com/kampretopalso/lotr-lcg/commit/e0b32eb8a59a7127f758bfc57b207457c10f961d) · [Rencana v1.4](ROADMAP-2.0.md)

## Apa yang berubah bagi pemain

Buka HTML seperti biasa. Jika browser membuka lokasi penyimpanan baru, pilih **Simpan / Muat → Ekspor** di versi asal, lalu **Impor jurnal → Simpan salinan** di versi baru. Gunakan berkas asli sebagai cadangan. Format jurnal, nomor kartu dan aturan 15 untuk bab baru tetap sama. Kartu Dwarves of Durin masih berada dalam pratinjau.

Di mode kooperatif, riwayat luka akhir ronde kini mencatat **Shadow Key** sebagai sumbernya. Sebelumnya nama kartu masuk ke parameter penanda serangan Hill Troll. [Uji efek](tests/effects.cjs) memeriksa satu luka, pemain penerima dan nama sumber pada meja 2–4 pemain.

## Cakupan migrasi

- [Pengatur sesi](engine.ts), [mesin inti](src/engine) dan [24 modul kartu](src/cards) memakai satu [konfigurasi TypeScript](tsconfig.json) dengan `strict`, `noUncheckedIndexedAccess` dan `exactOptionalPropertyTypes`.
- [Tipe data permainan](src/cards/runtime.d.ts) mendeskripsikan zona, keputusan, efek, serangan, bab dan penghubung antarmodul. [Uji tipe](tests/contracts.ts) memeriksa beberapa kesalahan yang harus ditolak saat build, termasuk nomor pemain kelima, perubahan identitas kartu dan penggunaan parameter serangan yang keliru.
- [Proses build](scripts/engine-source.cjs) mengompilasi kode yang sama untuk pengujian dan permainan offline. Browser menjalankan hasil kompilasi JavaScript. Antarmuka, penyimpanan browser, audio dan animasi tetap menggunakan JavaScript. Tidak ada dependensi baru.
- Uji lama mendeteksi tambahan kolom pada Orc Guard, kartu yang dibuat selama permainan. Bentuk kartu ini dikembalikan ke bentuk v1.3.5. Pengecekan pemulihan tetap membandingkan data lengkap.

## Hasil verifikasi

| Pemeriksaan | Hasil |
|---|---|
| `npm test` | 31 pemeriksaan lulus, termasuk latihan, solo, kooperatif 2–4 pemain, serah perangkat, bantuan dan pengaturan |
| Skenario dan kampanye | Lima skenario, tiga bab inti, mini-kampanye dua bab dan Mirkwood Paths lima bab |
| Bab V, tim 2 / 3 / 4 pemain | Menang dalam 8 / 9 / 10 ronde di Mudah dan 7 / 8 / 8 ronde di Standar |
| Simpanan lama | 107 pemulihan dari v0.9 dan masing-masing 108 dari v1.0, v1.1, v1.2. Total 431 |
| Ekspor dan impor jurnal | 42 pemindahan di tengah bab, tujuh per versi dari v1.3 hingga v1.3.5 |
| Acuan v1.3 | 1.067 keputusan dalam tujuh kemenangan cocok |
| Acuan v1.3.5 | 4.993 keputusan dari 16 permainan cocok pada keadaan dan pilihan yang direkam |
| Petunjuk langkah | 29.555 saran sah pada 80 kombinasi skenario dan pengaturan |

Uji terpisah di Chrome offline memakai profil sementara. Ekspor v1.3.5 untuk 1–4 pemain dimuat kembali melalui menu jurnal. Tangan, dek pertemuan dan keputusan tertunda cocok. Tangan tetap tertutup saat berpindah pemain. Tiga tim menyelesaikan kampanye Standar dan memuat ulang setiap tahap bab V. Layar hasil serta jurnal diperiksa pada 390 × 844, 1024 × 768 dan 1366 × 768. Chrome berhasil membaca 138 gambar WebP dan 32 berkas MP3.

Ukuran layar disimulasikan pada Chrome desktop. Safari, Firefox dan perangkat fisik belum diuji dalam audit ini. Hasil rekaman berlaku untuk jalur yang diperiksa.

## Pengukuran mesin

Satu putaran [audit](scripts/audit-135.cjs) memutar ulang satu bab solo Mudah dan tiga kampanye Standar dengan tim 2–4 pemain. Setiap pengukuran memakai lima putaran pemanasan dan 20 putaran per versi secara bergantian di Node.js v26.7.0. Pengukuran ini mengecualikan tampilan, suara dan waktu membuka HTML.

| Uji | Median v1.3.5 | Median v1.3.6 | Persentil ke-95 v1.3.5 | Persentil ke-95 v1.3.6 |
|---|---:|---:|---:|---:|
| 1 | 57,25 ms | 59,47 ms | 67,45 ms | 71,42 ms |
| 2 | 56,03 ms | 58,89 ms | 63,81 ms | 64,38 ms |
| 3 | 58,05 ms | 62,16 ms | 71,16 ms | 69,62 ms |

Median bertambah 2,22–4,11 ms per 16 permainan dalam tiga uji lokal. HTML bertambah 21.455 byte dari 27.955.099 menjadi 27.976.554 byte. Angka ini tidak mengukur respons layar di perangkat pemain.

Saat menentukan apakah kartu bisa dimainkan, mesin kooperatif kini mencari pahlawan pembayar sekali per pemeriksaan. Perubahan bekal atau kendali tetap diperiksa pada keputusan berikutnya. Uji Wandering Took memastikan sekutu dan pahlawan milik rekan tidak membayar biaya pemain aktif.

## Cara mengulang pemeriksaan

Gunakan repositori dengan riwayat commit v1.3 hingga v1.3.5. Pengujian Chrome di atas dilakukan terpisah.

```sh
npm ci
npm run typecheck
npm test
node tests/parity.cjs --verify-v13
node tests/parity.cjs --verify-journals
npm run audit:engine
```
