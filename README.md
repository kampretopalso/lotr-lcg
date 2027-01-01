# The Lord of the Rings · The Card Game · The Dark of Mirkwood

Permainan kartu berbahasa Indonesia untuk 1–4 pemain di satu perangkat. Tersedia mode solo, kooperatif bergantian, lima skenario mandiri, Mirkwood Paths lima bab, mini-kampanye dua bab, penyusun dek, dan latihan satu ronde.

[Panduan jurnal dan audit v1.3](JURNAL-1.3.md) · [Hasil uji kooperatif bab V](UJI-BAB-V.md) · [Roadmap hingga v2.0](ROADMAP-2.0.md)

## v1.5.5 · Interaksi antar-dek

Di [game offline](dist/LOTR-Dark-of-Mirkwood.html), pilih **Dwarves of Durin** dan **Elves of Lórien** di koleksi. Untuk bermain bersama, pilih dek Dwarves untuk pemain 1, buka tab pemain 2, lalu pilih dek Elves. Kedua dek berisi 50 kartu dan masing-masing memiliki tiga pahlawan awal.

**Brok Ironfist** bisa masuk melalui respons setelah pahlawan Dwarf gugur. Di permainan solo baru, respons ini tidak lagi memicu Nori atau Legacy of Durin. Jika kamu memainkan Brok dari tangan dengan cara biasa, kedua respons itu tetap tersedia selama syaratnya terpenuhi.

Simpanan lama mempertahankan aturan sampai skenario berakhir. Bab baru dan percobaan ulang memakai aturan terbaru. Gunakan v1.5.5 untuk membuka jurnal yang sudah mencatat aturan baru. Defenders of Gondor dan Riders of Rohan masih dapat dilihat di katalog sebagai pratinjau.

## v1.5.4 · Pergantian pemain dan pemulihan sesi

1. Di [game offline](dist/LOTR-Dark-of-Mirkwood.html), ketuk kartu tangan untuk melihat detailnya. Dua salinan dengan nama yang sama tetap bisa dipilih secara terpisah.
2. Saat bermain bergantian, tekan **Tutup tangan** sebelum menyerahkan perangkat. Jika keputusan berpindah pemain, layar serah terima muncul otomatis. Pemain yang namanya tertera menekan **Buka tangan saya**.
3. Muat simpanan dari **Simpan / Muat**. Permainan kembali ke keputusan yang tertunda. Dalam kooperatif, tangan tetap tertutup sampai pemain aktif membukanya. Jika jurnal gagal diperiksa, coba salinan lain. Pemeriksaan itu tidak menimpa sesi aktif.

Layar serah terima menjaga privasi saat berbagi perangkat. Jurnal berisi informasi untuk merekonstruksi permainan, jadi bagikan hanya kepada orang yang dipercaya.

## v1.5.3 · Pratinjau misi dan pertempuran

Buka [game offline](dist/LOTR-Dark-of-Mirkwood.html), aktifkan pratinjau, lalu pilih peserta misi, penyerang atau pembela. Buka panel angka untuk membandingkan pilihan sebelum mengonfirmasi. Dalam mode kooperatif, pemain yang membantu juga bisa memeriksa kontribusi Sentinel dan Ranged.

- **Misi.** Memilih Dáin untuk ikut misi dapat mengurangi tekad Dwarf lain bila ia menjadi lelah. Periksa berapa kemajuan yang masuk ke lokasi aktif dan berapa yang tersisa untuk misi.
- **Serangan.** Bandingkan Mirkwood Runner sendiri dan bersama rekan. Saat ia menyerang musuh sendirian, ia mengabaikan pertahanan. Menambah penyerang bisa mengurangi luka yang diberikan.
- **Pertahanan.** Pratinjau memperhitungkan pembela yang akan lelah. Kartu bayangan tetap tertutup hingga waktunya dibuka. Setelah efeknya selesai, periksa lagi kekuatan musuh dan sisa nyawa penerima luka.

Perkiraan memakai informasi saat itu. Kartu pertemuan baru, respons opsional, dan efek bayangan bisa mengubah hasil. [Cara kerja mesin](ARSITEKTUR.md) · [Uji hasil permainan](tests/outcomes.cjs)

## v1.5.2 · Syarat main dan sasaran

Buka [game offline](dist/LOTR-Dark-of-Mirkwood.html) dan pilih kartu tangan. Jika kartu belum bisa dimainkan, detailnya menjelaskan syarat yang belum terpenuhi. Dengan pratinjau aktif, kamu bisa melihat hingga empat nama sasaran pertama dan jumlah sasaran lainnya. Untuk efek yang meminta pilihan pemain di awal, daftar penerima mengikuti urutan giliran.

- **Common Cause** memerlukan pahlawan siap yang kamu kendalikan. Pahlawan lelah yang kamu siapkan boleh milik rekan.
- **Stand and Fight** bisa mengambil sekutu yang memenuhi syarat dari buangan rekan. Kamu membayar dan mengendalikannya. Pemilik asli tetap sama.
- **Fortune or Fate** tidak bisa mengembalikan Glóin bila Glóin versi sekutu masih berada di meja.
- Bila kamu membatalkan pilihan sasaran sebelum membayar, kartu tetap di tangan dan bekal tetap utuh.

[Aturan mesin](ARSITEKTUR.md) · [Pengujian solo dan kooperatif](tests/play.cjs)

## v1.5.1 · Biaya dan bekal

Buka [game offline](dist/LOTR-Dark-of-Mirkwood.html) dan pilih kartu tangan. Angka di sudut kartu menunjukkan biaya cetak. Tombol **Mainkan** menunjukkan biaya saat ini. Aktifkan pratinjau untuk melihat bekal tiap pahlawan sebelum dan sesudah membayar.

- Setelah O Lórien! aktif, Naith Guide tetap tercetak 2 dan bisa dimainkan dengan 1 bekal. Membuka rincian kartu tidak memakai diskon.
- Erebor Guard dapat dibayar dengan 4 bekal atau dengan 2 bekal sambil membuang dua kartu teratas dek jika tersedia.
- Jika kamu memasang perlengkapan pada pahlawan rekan, periksa sumber bekalmu sendiri. Pahlawan yang menerima perlengkapan bisa berada di bawah kendali pemain lain.

[Arsitektur dan pengujian](ARSITEKTUR.md) · [Tahap berikutnya](ROADMAP-2.0.md)

## v1.5.0 · Elves of Lórien

Buka [game offline](dist/LOTR-Dark-of-Mirkwood.html), lalu pilih **Pakai dek Elves of Lórien · 50 kartu** untuk bermain dengan Celeborn, Galadriel dan Haldir. Elrond dan kartu cadangan tersedia untuk dek sendiri. [Panduan Elves](LORIEN-1.5.md) memuat contoh satu ronde, cara membantu rekan, dan hasil uji di lima skenario.

## v1.4.0 · Dwarves of Durin

Buka [game offline](dist/LOTR-Dark-of-Mirkwood.html). Saat memilih hero, tekan **Pakai dek Dwarves of Durin · 50 kartu** untuk langsung memakai Dáin Ironfoot, Ori dan Bifur. Nori tersedia di kolom Spirit. [Panduan v1.4](DURIN-1.4.md) menjelaskan cara memakai paket dalam solo dan kooperatif, menggali dek, serta memilih kartu lintas produk.

## v1.3.6 · Mesin permainan TypeScript

Versi ini mempertahankan aturan dan format jurnal v1.3.5. Riwayat kooperatif kini mencatat Shadow Key sebagai sumber luka akhir ronde. [Catatan migrasi v1.3.6](MESIN-1.3.6.md) memuat hasil pengujian dan perbandingan dengan [v1.3.5](MODUL-1.3.5.md).

Pilih kartu di meja untuk melihat **Mengapa angkanya berubah?** saat ada bonus atau penalti. Papan dan pratinjau memakai perhitungan yang sama. [Catatan aturan v1.3.4](EFEK-1.3.4.md) menjelaskan koreksi kartu dan perubahan yang berlaku saat memulai bab baru.

Solo dan kooperatif kini memakai urutan tujuh fase yang sama. Saat giliran berpindah, serahkan perangkat kepada pemain yang ditunjuk sebelum membuka tangan. Gunakan **Tutup tangan** untuk mengunci kembali layar. [Catatan v1.3.3](MESIN-1.3.3.md) menjelaskan pengujian sesi dan batas perubahan.

## Katalog kartu universal

Pilih **Koleksi kartu**. Cari `dain` untuk melihat dua versi Dáin Ironfoot atau pilih **Semua jenis → Hero** untuk menelusuri 73 cetakan hero. [Panduan katalog](KATALOG-1.3.2.md) menjelaskan filter, stok, cetakan ulang dan kartu unik.

Dari 1.193 cetakan di 15 produk, 251 sudah aktif. Sebanyak 942 cetakan lain masih berstatus **Pratinjau** dengan teks asli bahasa Inggris. Tersedia 20 hero yang bisa dimainkan, termasuk empat hero MEC103 dan empat hero MEC104.

Satu berkas memuat aturan, tampilan, ilustrasi dan audio. Untuk membawa kampanye dari v1.3 hingga v1.3.6, gunakan **Simpan / Muat → Ekspor** pada versi asal lalu **Impor jurnal → Simpan salinan** pada versi uji. Simpanan lokal dapat terpisah bila alamat berkas berubah.

Cabang `engine/typescript` memulai [enam tahap migrasi](ROADMAP-2.0.md#fondasi-engine-sebelum-ekspansi-hero) dari [versi audit v1.3](https://github.com/kampretopalso/lotr-lcg/tree/214078b6a024e004c7a6a0a02f92aa5e8e39ba88). Versi ini mempertahankan lima skenario, format ekspor jurnal dan urutan pilihan untuk simpanan lama. Dwarves of Durin adalah paket hero pertama yang aktif.

## Mirkwood Paths · Lima bab

Pilih **Mulai Permainan → Mirkwood Paths · 5 bab** untuk memulai di Passage Through Mirkwood. Jika sudah menamatkan kampanye inti, muat jurnalnya lewat **Simpan / Muat** lalu pilih **Lanjut ke The Oath · Bab 4**. Game membuat salinan jurnal sehingga hasil tiga bab tetap tersedia. Lihat [panduan Mirkwood Paths](MIRKWOOD-PATHS.md) untuk aturan pahlawan, bantuan dan beban.

## The Dark of Mirkwood · Versi uji

Buka [The Dark of Mirkwood](dist/LOTR-Dark-of-Mirkwood.html) dan pilih **Permainan mandiri**. Panduan [The Oath](THE-OATH.md) dan [The Caves of Nibin-Dûm](THE-CAVES.md) menjelaskan tujuan tahap, susunan kartu dan penyimpanan. Kedua skenario memakai dek pemain dari set inti. Untuk memainkan keduanya berurutan, pilih **Mulai Permainan → Mini-kampanye · The Dark of Mirkwood**. Lihat [panduan mini-kampanye](MINI-KAMPANYE.md) untuk bantuan, beban dan hadiah akhir. Proses build mempertahankan berkas v1.2 RC1 dan The Oath sebelumnya.

## Mulai dengan v1.2 RC1

Unduh [HTML siap main](dist/LOTR-v1.2.html) dan buka di browser. Gambar, font, logika, dan efek audio sudah disematkan. Gunakan **Pengaturan → Uji efek** untuk pratinjau, atau ikuti [panduan latihan](PANDUAN.md). Data permainan tersimpan di browser pada alamat yang dipakai. Mengganti port atau membuka berkas HTML lain dapat membuat simpanan lama tidak terlihat.

## Versi 1.2 · Tahap 4 dan 5

Buka **Riwayat → Ringkasan per ronde** untuk menelusuri perubahan ancaman, bekal, luka, dan kemajuan. Saat memuat simpanan, periksa fase dan keputusan tertunda. Di meja kooperatif rincian muncul setelah pemilik giliran membuka tangan.

[Panduan singkat](PANDUAN-1.2.md) · [Catatan kandidat rilis](CATATAN-RILIS-1.2.md) · [Lembar uji lima pemula](UJI-PEMULA-1.2.md). Penerimaan pemain masih menunggu uji langsung.

## Versi 1.2 · Tahap 3

Layar pergantian menjelaskan giliran siapa, alasannya, dan situasi tim. Coba **Latihan 3 pemain** untuk menahan serangan lewat **Sentinel** dan menyerang bersama lewat **Ranged**. [Panduan kooperatif](KOOPERATIF-1.2.md) menjelaskan kapan menyerahkan perangkat, mengonfirmasi bantuan, atau melewatinya.

## Pendamping setelah latihan

Setelah **Latihan satu ronde**, pilih **Lanjut dengan petunjuk** atau **Main mandiri**. Keduanya meneruskan meja yang sama. Ketuk **Saran langkah** untuk melihat satu pilihan yang sah, alasan, dan dampaknya. Tekan **Pilih sendiri** untuk kembali tanpa menjalankan saran. [Contoh ronde kedua](PETUNJUK-1.2.md) menjelaskan cara mencoba jalur berbeda.

## Pratinjau keputusan

Lihat [panduan pratinjau keputusan](PRATINJAU-1.2.md) untuk membandingkan peserta misi, sumber bekal, sasaran perlengkapan, pembela, dan penyerang. Buka **Pengaturan → Bantuan bermain → Pratinjau keputusan** untuk mengaktifkan atau mematikan semua pratinjau. [Roadmap](ROADMAP-1.2.md) dan [kajian paket tambahan](KAJIAN-EKSPANSI.md) menjelaskan rencana selanjutnya. Ekspansi tetap terpisah dari HTML v1.2 RC1.

## Versi 1.1

Lihat [hasil audit 17 temuan](AUDIT-1.1.md). Skenario yang sedang berjalan dari simpanan lama tetap memakai urutan keputusan lama. Mulai bab berikutnya atau ulangi skenario untuk memakai perbaikan aturan.

Game offline memuat ilustrasi untuk 317 cetakan. Sebanyak 251 cetakan aktif berasal dari Core Set, The Dark of Mirkwood, Dwarves of Durin dan Elves of Lórien. Sebanyak 66 cetakan Defenders of Gondor dan Riders of Rohan bisa dilihat sebagai pratinjau. Buka **Koleksi kartu** dari menu awal atau lihat [panduan meja 3D, latar skenario dan audio](TAMPILAN-1.1.md).


Pilih **Mulai Permainan** untuk masuk ke latihan, permainan mandiri atau kampanye. Pilih **Simpan / Muat** untuk melanjutkan v0.9, v1.0, atau v1.1 dari profil dan alamat yang sama. Simpanan browser dan berkas JSON kampanye solo didukung.

- [Panduan singkat dan cara melanjutkan v0.9](PANDUAN-SINGKAT.md)
- [Latihan satu ronde dan pintasan](PANDUAN.md)
- [Catatan rilis v1.0, hasil uji dan batasan](CATATAN-RILIS.md)

## Pengembangan

Jalankan dari direktori proyek dengan Node.js 22 atau lebih baru dan FFmpeg dengan libwebp di PATH. Pemain cukup membuka HTML.

```sh
npm ci
npm run build
node live.cjs
```

Buka [server lokal](http://127.0.0.1:5197/). Jalankan kembali perintah build setelah mengubah sumber, lalu muat ulang halaman.

- [Modul TypeScript](src/engine) mendefinisikan kartu, pemain, fase, zona dan keputusan. Modul ini sudah menangani pembuatan kartu, kocokan, urutan pemain, pergantian fase, daftar kartu di medan, selisih serangan dan pertahanan, serta jawaban atas pilihan. Modul tidak mengakses tampilan atau penyimpanan browser.
- [engine.ts](engine.ts) mengatur sesi dan menghubungkan alur solo serta kooperatif dengan [modul kartu](src/cards). [Pendaftaran efek](src/engine/card-hooks.ts) memeriksa pemicu ganda. `cards.json` memuat data kartu. Satu [konfigurasi TypeScript ketat](tsconfig.json) mencakup mesin, 24 modul kartu dan [uji tipe](tests/contracts.ts). Antarmuka dan penyimpanan browser tetap memakai JavaScript.
- `npm run typecheck` memeriksa tipe tanpa membangun HTML. `npm run build` memeriksa tipe, lalu [menggabungkan modul](scripts/engine-source.cjs) menggunakan esbuild. Pembuat latihan dan simulasi tanpa tampilan menggunakan sumber yang sama. Node.js, TypeScript dan esbuild hanya dipakai saat pengembangan.
- `cooperation.js` dan `cooperation.css` mengatur serah perangkat dan penjelasan bantuan. Daftar calon penolong berasal dari `coop.supporters` di [engine.ts](engine.ts).
- `coach.js` dan `coach.css` mengatur bantuan sesuai keadaan meja. Pilihan petunjuk tersimpan dalam konfigurasi sesi. Saran memakai indeks pilihan yang sudah tersedia di mesin permainan.
- `forecast.js` dan `forecast.css` mengatur pratinjau pertempuran serta cara membuka dan mengonfirmasi pilihan. `planning.js` dan `planning.css` menangani misi, pembayaran, dan perlengkapan. Melihat perbandingan tidak menambahkan keputusan ke riwayat.
- `ui.js`, `table.js` dan `hub.js` menangani permainan solo, kooperatif, dan menu.
- `scenes.js` dan `scenes.css` mengatur adegan dan putar ulang. Efek memakai salinan informasi publik selama satu aksi. Menarik kartu hanya mengirim jumlahnya.
- `realm.js` dan `realm.css` mengatur tampilan CSS 3D, galeri, dan pemutaran Web Audio dari MP3 di `assets/audio`.
- `pictures.cjs` memasangkan judul dengan JPEG di subfolder `assets/illustrations`. Hasil WebP dibuat di `.art-cache` untuk mempercepat build berikutnya. Lihat [indeks](assets/illustrations/index.csv).

## Pengujian

Jalankan `npm test` setelah `npm ci` untuk membangun HTML dan menjalankan seluruh rangkaian. Proses berhenti pada kegagalan pertama.

[Uji pembanding](tests/parity.cjs) memutar ulang tujuh kemenangan bab I dengan total 1.067 keputusan. Empat permainan menggunakan skema rekaman 11 untuk 1–4 pemain dan tiga memakai aturan tim 2–4 pemain. Rekaman Standar baru memakai aturan 15 sejak v1.3.4. Impor mempertahankan aturan yang tersimpan, termasuk aturan 14. Setiap langkah merekam urutan dek, tangan, kondisi kartu, kemajuan, fase, pemain serta pilihan. Ringkasannya harus cocok dengan [acuan v1.3](tests/reference-v1.3.json). Jalankan `node tests/parity.cjs --verify-v13` untuk memeriksa acuan terhadap commit asli bila riwayat Git tersedia. Untuk menguji pemindahan 42 jurnal dari enam versi terdahulu di tengah bab, jalankan `node tests/parity.cjs --verify-journals` pada repositori yang memuat keenam commit tersebut. Pengujian rutin hanya memerlukan berkas lokal.

Setelah build, jalankan `npm run audit:engine` untuk membandingkan 16 permainan dengan HTML v1.3.6 dari riwayat Git. Skrip memeriksa keputusan dan hasil sebelum mengukur waktu pemutaran ulang.

Untuk menjalankan pemeriksaan satu per satu setelah build, gunakan perintah berikut.

```sh
node tests/engine.cjs
node tests/card-modules.cjs
node tests/effects.cjs
node tests/sessions.cjs
node tests/catalog.cjs
node tests/parity.cjs
node test-journal.cjs
node test-damage.cjs
node check.cjs
node test-forecast.cjs
node test-coach.cjs
node test-team.cjs
node test-history.cjs
node test-expansions.cjs
node test-oath.cjs
node test-caves.cjs
node test-mini.cjs
node test-mirkwood.cjs
node test8.cjs
node test9.cjs
node test-release.cjs
node test-release.cjs 0.9
node test-release.cjs 1.1
node test-release.cjs 1.2
node test-media.cjs
node test-scenes.cjs
node test-ui.cjs 2
node test-ui.cjs 3
node test-ui.cjs 4
node random.cjs 40
```

Biarkan HTML v0.9, v1.0, v1.1, dan v1.2 tersedia di folder `dist`. Skrip `test-release.cjs` menjalankan kedua versi dengan penyimpanan simulasi terpisah dan membandingkan keadaan permainan setelah dimuat.

Pengujian meliputi aturan, urutan aksi, privasi tangan, simpan dan muat, perpindahan ronde, adegan dan kampanye. Periksa juga animasi serta keluaran suara di browser dengan **Uji efek**.

Proyek pribadi dengan materi kartu dan gambar yang disediakan untuk proyek ini. Lisensi font disimpan di `assets/fonts`.
