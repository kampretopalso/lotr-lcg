# Roadmap pengembangan hingga v2.0

**Target v2.0** · Satu aplikasi offline untuk bermain solo atau kooperatif 2–4 pemain, menyusun dek lintas produk, memindahkan progres tim dengan aman, dan menuntaskan perjalanan dari The Fellowship of the Ring hingga The Return of the King. Mirkwood Paths, Angmar Awakened, Dream-chaser dan Ered Mithrin tetap punya jurnal masing-masing.

**Posisi saat ini** · [v1.3 hasil audit](https://github.com/kampretopalso/lotr-lcg/commit/214078b6a024e004c7a6a0a02f92aa5e8e39ba88) menjadi pembanding tetap. Pengembangan berlanjut di [engine/typescript](https://github.com/kampretopalso/lotr-lcg/tree/engine/typescript). Enam tahap migrasi mendahului aktivasi Dwarves of Durin. Setiap tahap harus tetap menghasilkan satu berkas HTML yang bisa dimainkan tanpa koneksi internet.

## Fondasi engine sebelum ekspansi hero

| Tahap | Perubahan | Bukti yang diperlukan |
|---|---|---|
| **1.3.1** | **Lulus uji teknis di cabang migrasi.** [Modul TypeScript ketat](src/engine) menangani kartu, kocokan, fase, zona, urutan pemain dan keputusan. | [Tujuh kemenangan dan 1.067 keputusan](tests/reference-v1.3.json) cocok dengan v1.3. Uji mencakup 431 pemulihan sesi v0.9–v1.2. Chrome offline berhasil memuat jurnal v1.3 untuk 1–4 pemain dan menyelesaikan kampanye Standar untuk 2–4 pemain. |
| **1.3.2** | **Lulus uji teknis di cabang migrasi.** [Katalog](KATALOG-1.3.2.md) memuat 15 produk, 1.193 cetakan dan 73 cetakan hero. Pemilihan dan jurnal membaca daftar hero aktif. | [Uji katalog](tests/catalog.cjs) memeriksa pemetaan 189 cetakan aktif, stok, kartu unik, versi Dáin dan Glóin, serta penggantian hero. [Uji jurnal](tests/parity.cjs) melanjutkan 14 sesi v1.3 dan v1.3.1 sampai menang. |
| **1.3.3** | **Lulus uji teknis di cabang migrasi.** [Alur bersama](MESIN-1.3.3.md) mengatur tujuh fase, giliran persiapan dan keputusan. Langkah tambahan dapat dipasang di setiap fase. | [Empat sesi](tests/sessions.cjs) menang berselang-seling tanpa mengubah sesi di layar. Pilihan pemain pertama, serah perangkat, Sentinel dan Ranged tetap berfungsi. Jurnal v1.3 hingga v1.3.2 diuji terpisah. |
| **1.3.4** | **Lulus uji teknis di cabang migrasi.** [Statistik dan efek](EFEK-1.3.4.md) menyatukan sumber angka, durasi, tipe dan kontrol, larangan, kekebalan, pembatalan, penggantian serta antrean Forced dan Response. | [Uji 1–4 pemain](tests/effects.cjs) memeriksa pratinjau dan hasil. [Uji luka dan bayangan](test-damage.cjs) serta [rekaman kampanye](test-mirkwood.cjs) memeriksa urutan keputusan. Bab baru memakai aturan 15. Simpanan lama mempertahankan aturan asal. |
| **1.3.5** | **Lulus uji teknis di cabang migrasi.** [Modul efek dan hasil audit](MODUL-1.3.5.md) mencakup Core Set dan The Dark of Mirkwood. | [Audit mesin](scripts/audit-135.cjs) cocok pada 4.993 keputusan. Enam kemenangan bab V, 431 pemulihan, 35 pemindahan jurnal dan uji Chrome offline lulus. Hasil performa, ukuran HTML dan batas uji layar dicatat. |
| **1.3.6** | **Lulus uji teknis di cabang migrasi.** [Migrasi mesin TypeScript](MESIN-1.3.6.md) mencakup sesi solo, kooperatif dan semua modul kartu. | Pengujian mencakup 31 pemeriksaan, 431 pemulihan, 42 jurnal lintas versi dan perbandingan 4.993 keputusan dengan v1.3.5. |

**Prinsip migrasi** · Pertahankan data jurnal, urutan pilihan dan kocokan selama migrasi. Bila koreksi aturan mengubah jalur permainan, sediakan pembaca versi lama dan uji khusus. Bandingkan hasil dengan acuan tetap sebelum menggabungkan cabang. Mekanik khusus seperti Sailing dan dek gua masuk bersama ekspansinya.

## Keputusan rilis v1.2

| Tahap dalam [roadmap awal](ROADMAP-1.2.md) | Status | Bukti dan tindak lanjut |
|---|---|---|
| 1 · Pratinjau | Lulus teknis | Uji misi, biaya, perlengkapan dan duel melalui `test-forecast.cjs`. |
| 2 · Pendamping setelah latihan | Lulus teknis | `test-coach.cjs` memeriksa saran legal. Dua pilihan setelah latihan masih perlu dinilai oleh pemula. |
| 3 · Serah perangkat | Lulus teknis | `test-team.cjs` dan `test-ui.cjs` memeriksa privasi, Sentinel, Ranged serta penerimaan dan penolakan bantuan. |
| 4 · Ringkasan dan pemulihan | Lulus teknis | `test-history.cjs` dan `test-release.cjs` mencakup riwayat dan pemulihan. Uji terbaru terhadap versi ekspansi memuat kembali 431 sesi dari v0.9 sampai v1.2. |
| 5 · Penerimaan dan rilis | **Masih RC1** | Panduan dan catatan rilis tersedia. Dua butir penerimaan belum bisa ditutup. |

**Sebelum memberi label final**, gunakan [lembar uji pemula](UJI-PEMULA-1.2.md) pada berkas v1.2 yang akan dirilis. Minimal empat dari lima pemula harus menyelesaikan ronde kedua dan menjelaskan satu perubahan angka tanpa arahan manusia. Uji bantuan Sentinel dan Ranged dalam kelompok, termasuk penolakan serta pemuatan saat giliran berpindah. Tinjau semua temuan yang berpotensi membuat permainan macet, mengubah hasil, merusak simpanan, atau membuka kartu privat. Perbaiki dan uji ulang sebelum menutup pemeriksaan terakhir.

## Tahapan v1.5 setelah Elves of Lórien

Ikuti [rancangan arsitektur](ARSITEKTUR.md) secara bertahap. Setiap perubahan mempertahankan game offline, simulasi tanpa layar, privasi tangan, dan pemulihan jurnal. Tinjau hasil satu tahap sebelum memulai tahap berikutnya.

| Versi | Fokus | Bukti selesai |
|---|---|---|
| **1.5.1** · selesai | Mesin menentukan biaya efektif dan sumber bekal untuk solo serta kooperatif. Tombol, petunjuk dan pratinjau membaca hasil yang sama. | Uji O Lórien!, Erebor Guard, biaya X, nol, gratis, pembayar manual dan otomatis, serta batal sebelum pembayaran. Bandingkan pratinjau dengan bekal yang benar-benar terpakai untuk 1–4 pemain. |
| **1.5.2** · selesai | [Syarat main dan sasaran](src/cards/play.ts) dipakai bersama oleh solo, kooperatif dan detail kartu. | Uji keunikan, batas sekutu dan perbedaan pemilik, pengendali serta pembayar. |
| **1.5.3** · selesai | [Perhitungan misi, serangan dan pertahanan](src/engine/outcomes.ts) dipakai bersama oleh mesin, papan, pratinjau dan pendamping. | Tanpa efek baru, angka hasil sama dengan pratinjau. Bayangan tersembunyi tetap rahasia. |
| **1.5.4** · selesai | [Tampilan kartu tangan per kursi](src/engine/seat-view.ts), [pemulihan sesi](src/engine/checkpoint.ts) dan [penyimpanan browser](storage.js) terpisah. | Saat pemain berganti, tangan ditutup. Pemulihan sebelum dan sesudah keputusan mengembalikan pilihan yang tepat. |
| **1.5.5** · selesai | [Pendaftaran paket dan operasi bersama](src/cards/starters.ts) untuk Dwarves dan Elves. [Uji efek](tests/starter-effects.cjs) mencakup 1–4 pemain. | Efek yang sama memakai operasi bersama. Tiap kelompok efek memiliki contoh sah dan terlarang serta rekaman permainan. |

**Hasil v1.5.1** · [Uji pembayaran](tests/payments.cjs) lulus pada 1–4 pemain. Seluruh 35 pemeriksaan lulus, termasuk pemutaran ulang 40 kemenangan Dwarves dan 19 kemenangan Elves. Uji terpisah memindahkan 63 jurnal dari sembilan revisi hingga v1.5.0. Detail Naith Guide diperiksa di Chrome offline pada lebar 390 dan 1.280 piksel.

**Hasil v1.5.2** · [Uji syarat dan sasaran](tests/play.cjs) membandingkan 118 kartu pada fase Persiapan, Misi dan Pertempuran. Seluruh 354 perbandingan dan 36 pemeriksaan proyek lulus. Uji terpisah memulihkan 70 jurnal dari sepuluh revisi hingga v1.5.1. Pratinjau dan pembatalan Celebrían’s Stone diuji di Chrome untuk 1–4 pemain pada lebar 390 dan 1.280 piksel.

**Hasil v1.5.3** · [Uji hasil aksi](tests/outcomes.cjs) memeriksa misi, serangan, pertahanan dan data animasi untuk 1–4 pemain. Seluruh 37 pemeriksaan proyek lulus. Uji terpisah memulihkan 77 jurnal dari 11 revisi hingga v1.5.2. Di Chrome offline, panel misi dan pertempuran, saran Mirkwood Runner serta kerahasiaan bayangan diperiksa pada lebar 390 dan 1.280 piksel.

**Hasil v1.5.4** · [Uji sesi](tests/sessions.cjs) dan [jurnal](test-journal.cjs) memeriksa 1–4 pemain. Sebanyak 84 jurnal dari 12 revisi hingga v1.5.3 berhasil dimuat dan dilanjutkan hingga menang. Chrome offline menampilkan kembali kartu dan keputusan yang sama pada lebar 390 dan 1.280 piksel. Pemeriksaan simpanan rusak mempertahankan permainan aktif. Seluruh 37 pemeriksaan lulus. Audit terhadap v1.5.3 memberikan hasil yang sama pada 16 kemenangan dan 4.993 keputusan.

**Hasil v1.5.5** · Seluruh 38 pemeriksaan lulus. [Uji bersama](tests/starter-suite.cjs) memeriksa 920 trio hero, 80 pembukaan dan 240 pemulihan. Sebanyak 59 rekaman kemenangan lama memuat 18.199 keputusan dan diperiksa pada 63 titik pemulihan. Uji lintas versi memulihkan 91 jurnal dari 13 revisi hingga v1.5.4. Chrome offline memeriksa filter koleksi solo serta kampanye campuran Dwarves dan Elves untuk 2–4 pemain pada lebar 390 dan 1.280 piksel.

**Berikutnya** · Aktifkan Defenders of Gondor terlebih dahulu, lalu Riders of Rohan. Mulai dari daftar cetakan, dek bawaan dan contoh efek sah serta terlarang. Uji bekal Gondor dan pemicu saat sekutu Rohan keluar dari permainan memakai operasi yang sudah tersedia. Kedua paket masih berupa pratinjau. Pengujian kemenangan Elves yang tersisa tetap menjadi pekerjaan terpisah.

## Rilis dan target konten

| Versi | Hasil untuk pemain | Syarat selesai |
|---|---|---|
| **1.3** | The Dark of Mirkwood dan Mirkwood Paths lima bab. Dua skenario mandiri, mini-kampanye, dan kelanjutan dari jurnal inti. | [Tim 2–4 pemain menang dalam mode Mudah dan Standar](UJI-BAB-V.md). [Ekspor, pemulihan jurnal, luka serentak dan bayangan berantai](JURNAL-1.3.md) lulus pengujian otomatis. Sudah dikirim ke GitHub. Uji penerimaan pemain tetap terpisah dari simulasi. |
| **1.4** | [Dwarves of Durin · versi uji lokal](DURIN-1.4.md). Tersedia filter kepemilikan produk, identitas cetakan, pilihan dek bawaan 50 kartu dan pahlawan alternatif. | Cocokkan semua baris MEC103 dengan stok dan teks. Uji bonus Dáin saat siap dan lelah, kartu terbuang dari dek, dan aturan unik untuk Glóin. |
| **1.5** | [Elves of Lórien](LORIEN-1.5.md) aktif dalam versi uji. Berikutnya Defenders of Gondor dan Riders of Rohan, bertahap per dek. Tampilkan saran kombinasi tanpa membocorkan tangan rekan. | Uji keempat dek bawaan dan dek campuran. Periksa syarat bekal Gondor, Silvan yang kembali ke tangan, dan sekutu Rohan yang keluar dari permainan. Cocokkan 128 baris cetakan dari empat paket. |
| **1.6** | Perluas pemulihan jurnal dan pengujian respons serentak v1.3 ke tim dengan dek campuran dari empat paket. | Lanjutkan permainan pada keputusan yang sama tanpa menimpa sumber. Beri peringatan mengenai isi privat berkas. Uji Théodred dengan Aragorn, Legolas dengan Blade of Gondolin, dan kegagalan impor berkas rusak. |
| **1.7** | Angmar Awakened. Tambahkan pahlawan, misi sampingan, dan kampanye tersendiri. | Uji pemilihan misi aktif, penempatan kemajuan, Capture dan keselamatan tawanan. Pulihkan simpanan saat ada dua misi. |
| **1.8** | Dream-chaser. Tambahkan kapal, pelayaran, musuh yang menaiki kapal, dan lokasi yang belum dipetakan. | Uji pembagian kapal, Sailing, Boarding dan Uncharted untuk 1–4 pemain. Simpan dan lanjutkan ketika tantangan sedang berlangsung. |
| **1.9** | Ered Mithrin. Tambahkan harta terjaga, dek gua terpisah dan perjalanan kampanye. | Uji Guarded (X), Deep, pemisahan dek dan pencatatan harta. Pastikan aturan ini hanya aktif pada skenario yang memakainya. |
| **2.0** | Saga The Lord of the Rings dalam tiga bagian. Mulai dengan The Fellowship of the Ring, lanjutkan The Two Towers, lalu The Return of the King. | Setiap bagian harus bisa dimainkan sebelum disambungkan. Uji Ring-bearer, The One Ring, Hide, Defense, Mire, pergantian rombongan, konsekuensi antarbagian, dan pemulihan jurnal sampai Mount Doom. |

## Persiapan tiap ekspansi

1. Gunakan hasil migrasi v1.3.6 sebagai acuan sebelum mengaktifkan paket hero pertama. Pertahankan pengujian simpanan lama saat menambah kartu.
2. Gunakan implementasi Dwarves of Durin v1.4 sebagai acuan untuk tiga paket berikutnya. Gunakan identitas produk dan nomor cetakan untuk membedakan kartu yang judulnya sama. Tinjau catatan koreksi dalam [kajian inventaris](KAJIAN-EKSPANSI.md) sebelum mengaktifkan efek.
3. Untuk setiap paket, cocokkan teks asli, terjemahan, jumlah, persiapan, biaya, sasaran, waktu pemicu dan batas pemakaian. Rekam contoh legal dan ilegal, lalu uji simpan dan muat tepat sebelum dan setelah keputusan. Ulangi uji pada mode solo, 2–4 pemain, Mudah dan Standar jika disediakan skenario.

## Dasar aturan dan kebutuhan data

- **MEC101 dan The Dark of Mirkwood** menjadi acuan permainan dasar, mode Mudah dan kampanye. Buku The Dark of Mirkwood halaman 7 membedakan jurnal dua bab dari kelanjutan perjalanan lima bab.
- **MEC103–106** memuat panduan dan susunan dek pemula. Inventaris beserta sumber kartu sudah tersedia. MEC103 dan MEC104 aktif. MEC105 dan MEC106 masih dalam pratinjau.
- **MEC107 dan 108**, **110 dan 111**, serta **114 dan 115** memasangkan perluasan pahlawan dan kampanye Angmar Awakened, Dream-chaser dan Ered Mithrin. **MEC109, 112, 113** menjadi acuan urutan Saga.
- Inventaris awal 15 CSV memuat 1.193 baris dan 2.515 salinan. Angka tersebut mencakup cetakan ulang. CSV kampanye MEC108, MEC111 dan MEC115 belum memuat kartu misi utama bertipe Quest. Lengkapi data sebelum pengujian skenario terkait.
- Untuk MEC107–115, buku aturan yang diberikan cukup untuk merencanakan mekanisme. Sebelum implementasi, cocokkan inventaris dan teks setiap kartu, termasuk kedua sisi misi, efek bayangan, jumlah salinan serta pengecualian mode Mudah. Gambar dapat menyusul dengan bingkai yang sudah tersedia.

Mode daring dan mode Epic Multiplayer dengan dua meja memerlukan rancangan giliran, privasi dan pemulihan tersendiri. Keduanya berada di luar target awal v2.0.
