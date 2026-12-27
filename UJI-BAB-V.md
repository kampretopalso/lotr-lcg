# Mirkwood Paths · Uji kemenangan kooperatif bab V

**Hasil** · Ketiga tim menang di The Caves of Nibin-Dûm dengan seluruh pemain masih aktif. Pengujian memakai mode Mudah, dek otomatis dan pergantian pemain pada satu perangkat. Satu atau beberapa pahlawan bisa gugur meski pemiliknya tetap bermain.

| Pemain | Kocokan bab V | Keputusan | Ronde menang | Ancaman akhir per pemain | Kemajuan Oathkeepers | Layar serah perangkat |
|---|---:|---:|---:|---|---:|---:|
| 2 | 2029 | 362 | 8 | 46, 47 | 12 | 154 |
| 3 | 11119 | 638 | 9 | 40, 45, 41 | 8 | 298 |
| 4 | 3153 | 868 | 10 | 49, 44, 47, 43 | 8 | 454 |

Di ketiga permainan, ancaman tertinggi mencapai 40 atau lebih. Tim memenuhi syarat kemenangan tetapi tidak menerima Ranger Sense. Uji terpisah memeriksa penawaran hadiah pada 39 dan penolakannya pada 40.

## Cara pengujian

1. Muat kembali perjalanan dari tiga skenario inti. Mainkan The Oath, catat hasil bab dan pilih pengganti pahlawan yang gugur melalui menu. Siapkan dek bab V.
2. Coba beberapa kocokan dan kombinasi pilihan legal. Simpan satu urutan menang per tim. Setiap pemutaran ulang dimulai sebelum pemasangan Adaptation dan penetapan tangan awal. Tidak ada penggantian kartu tarikan, pemindahan musuh, pengaturan skor, atau perubahan nilai luka dan kemajuan selama permainan.
3. Putar ulang 1.868 pilihan lewat kontrol permainan. Periksa empat tahap berurutan, serangan pemain pertama ke Cracked Pillar, minimal 4 luka sebelum perjalanan, kunjungan ke tiang, dan kemenangan setelah Chieftain keluar dengan sedikitnya 8 kemajuan. Periksa tangan tetap tertutup saat serah perangkat.
4. Simpan dan muat di masing-masing tahap, lalu muat jurnal akhir. Cocokkan keadaan permainan, keputusan berikutnya, daftar lima bab, ancaman dan hasil. Ulangi dengan Chrome lokal pada 390 × 844, 1024 × 768 dan 1366 × 768 untuk tim 2, 3 dan 4 pemain.

Angka di atas berasal dari simulasi otomatis dengan pencarian beberapa jalur. Angka ini tidak mengukur tingkat kemenangan, durasi bermain manusia atau kemudahan belajar. Mode Standar mendapat uji mekanisme empat tahap secara terpisah. Belum ada catatan kemenangan utuh mode Standar untuk ketiga ukuran tim.

## Perbaikan The Goblins

The Oath dan The Caves of Nibin-Dûm sama-sama menggunakan set The Goblins. Dua efek berikut sebelumnya hanya aktif di The Oath.

- **Wild Wargs** membuang kartu teratas dek pertemuan setelah menghadapi pemain. Musuh Goblin yang ditemukan langsung menghadapi pemain itu tanpa pemicu Saat dibuka.
- **Goblin Troop** menambahkan 1 serangan dan 1 pertahanan pada setiap musuh Goblin lain yang menghadapi pemain yang sama. Bonus hilang ketika Troop pergi. Goblin yang menghadapi pemain lain tidak mendapat bonus.

Sesi bab V yang sudah berjalan mempertahankan aturan lama agar nomor pilihan dan urutan kartu tetap sama. Pilih **Ulangi skenario** untuk langsung memakai perbaikan dengan kocokan baru. Memulai bab V dari persiapan di akhir bab IV juga memakai aturan baru.

## Pemeriksaan yang bisa diulang

Dari folder proyek, jalankan `node build.cjs`, `node test-caves.cjs`, `node test-mini.cjs`, dan `node test-mirkwood.cjs`. [Rekaman pilihan](routes-caves.json) mencakup tiga kemenangan dan tiga sesi dari versi sebelum koreksi. Pengujian akhir yang menyiapkan kondisi meja khusus untuk membandingkan pembagian hadiah tetap terpisah dari tiga kemenangan utuh.

Rujukan utama adalah buku The Dark of Mirkwood bagian The Caves of Nibin-dûm dan Mirkwood Paths, Rules Reference bagian Forced Abilities dan Constant Abilities, serta teks asli Wild Wargs dan Goblin Troop dalam [data MEC102](expansions/oath.json).
