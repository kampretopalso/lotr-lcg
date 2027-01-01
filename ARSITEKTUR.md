# Arsitektur LoTR LCG

**v1.5.5 · Modul ekspansi dan pengujian bersama**

[Roadmap](ROADMAP-2.0.md) · [Mesin TypeScript](MESIN-1.3.6.md) · [Elves of Lórien](LORIEN-1.5.md)

## Keputusan

Pertahankan mesin TypeScript, satu berkas HTML offline, dan cara bermain bergantian di satu perangkat. Ambil dua prinsip dari rancangan Quin. Mesin memutuskan apa yang sah dan apa hasilnya. Tampilan menjelaskan keputusan itu kepada pemain yang sedang memegang perangkat.

Kerjakan satu aturan dari awal sampai akhir sebelum berpindah ke aturan lain. Tiga tahap pertama menyatukan biaya, syarat main, sasaran serta hasil misi dan pertempuran. Tahap keempat memisahkan tampilan kartu tangan dari sesi dan jurnal. Tahap kelima menyatukan operasi yang sama pada dek ekspansi.

## Hasil pengujian

| Pemeriksaan | Hasil lokal |
|---|---|
| [Sesi terpisah](tests/sessions.cjs) | Empat permainan dijalankan berselang-seling sampai menang, dengan 727 pilihan. Uji memeriksa tangan tertutup, giliran dan pemisahan sesi. |
| [Pemutaran ulang dek bawaan](tests/durin-wins.cjs) | 40 kemenangan Dwarves dan 19 kemenangan Elves, total 18.199 pilihan dari rekaman yang sudah ada. |
| Detail Naith Guide setelah O Lórien! aktif | Biaya cetak tetap 2. Dalam solo dan kooperatif, tombol, pratinjau, dan pembayaran aktual sama-sama menunjukkan 1 bekal. |

Dua pemeriksaan pertama berjalan di Node.js tanpa browser, HTML, gambar maupun audio. Keduanya memakai [sumber mesin yang sama](scripts/engine-source.cjs) dengan [game offline](build.cjs). Rekaman membuktikan bahwa jalur keputusan lama masih berjalan. Mencari strategi kemenangan baru merupakan pekerjaan terpisah.

Pada v1.5.0 tombol solo masih menunjukkan 2 ketika pemain cukup membayar 1. [Uji pembayaran](tests/payments.cjs) sekarang memeriksa teks tombol di HTML hasil build, angka pratinjau dan perubahan bekal pada pahlawan. Uji ini juga membandingkan keadaan permainan sebelum dan sesudah membuka detail.

## Alur pembayaran v1.5.1

1. `cardPayment` di [engine.ts](engine.ts) memeriksa biaya cetak, efek yang aktif dan kursi pembayar. Nilai X tetap menunggu pilihan. Erebor Guard menawarkan dua cara pembayaran jika keduanya tersedia.
2. [payment.ts](src/engine/payment.ts) menghitung sumber yang sah dan pembagian bekal. Pahlawan dengan nol bekal tetap bisa menyediakan ikon bidang. `paymentProjection` memberi tampilan saldo sebelum dan sesudah tanpa mengubah permainan.
3. `settlePlay` menjalankan pilihan pemain setelah sasaran ditentukan. Jika pemain membuang kartu untuk Erebor Guard, mesin memeriksa kembali bekal sesudah efek buangan. Diskon O Lórien! terpakai saat sekutu dimainkan. Membuka detail atau membatalkan sasaran mempertahankan diskon.
4. Pembayaran manual mempertahankan urutan pilihan jurnal lama. Solo mencatat bekal yang telah dipilih sebelum menerapkan totalnya. Kooperatif langsung mengurangi setiap bekal yang dipilih. Keduanya memakai `manualPayment` untuk menghitung sisa dan pembayaran otomatis dari sumber terakhir.

## Alur pemilihan v1.5.2

1. `inspectPlay` di [engine.ts](engine.ts) menggabungkan perhitungan biaya dengan `playPlan` di [play.ts](src/cards/play.ts). Hasilnya mencakup alasan bila kartu terkunci, daftar sasaran awal dan pemain yang dapat menerima efek. Nilai `null` berarti tidak perlu memilih. Daftar kosong berarti kartu memerlukan sasaran yang belum tersedia.
2. [Aturan inti](src/cards/core/targeting.ts), [Durin](src/cards/durin.ts) dan [Lórien](src/cards/lorien.ts) menentukan syarat khusus tiap kartu. Urutan pemain mengikuti penanda pemain pertama dan melewati pemain yang tereliminasi.
3. Detail kartu membaca hasil mesin untuk tangan yang sedang dibuka. `choosePlay` memeriksa keberadaan kartu di tangan pembayar, lalu meneruskan pilihan sah ke pemain. Pembatalan sasaran awal terjadi sebelum pembayaran. Pilihan lanjutan yang bergantung pada hasil efek, misalnya urutan kartu setelah pencarian, tetap di modul efek masing-masing.
4. Urutan permintaan tetap mengikuti jurnal. Untuk Quick Strike, solo memilih penyerang sesudah membayar. Kooperatif memilihnya sebelum membayar. Uji pemulihan mencakup rekaman yang tersedia. Rekaman yang dahulu mengembalikan pahlawan unik saat ada salinan aktif dapat memiliki indeks pilihan berbeda setelah perbaikan Fortune or Fate.

[Uji tanpa tampilan](tests/play.cjs) membandingkan 118 kartu pada tiga fase di meja yang setara. Uji terpisah melibatkan pemain aktif lain untuk memeriksa kepemilikan, kendali, pembayaran, dan pemilihan penerima. [Uji HTML](tests/payments.cjs) memeriksa detail saat tangan terbuka dan ketika perangkat berpindah.

## Alur misi dan pertempuran v1.5.3

[Statistik](src/engine/statistics.ts) menghitung atribut satu kartu. [Perhitungan hasil](src/engine/outcomes.ts) menjumlahkan kontribusi, menerapkan pertahanan, dan menghitung luka serta sisa nyawa. [Penghubung permainan](engine.ts) menyediakan konteks papan, pembatasan skenario, dan waktu penerapan efek.

1. `questScore` menggabungkan peserta yang sudah berangkat dengan pilihan sementara. `questForecast` menerapkan aturan pembagian kemajuan ke lokasi dan misi serta memperkirakan ancaman per pemain. Mesin menghitung ulang setelah kartu pertemuan dan aksi pemain selesai.
2. `strikeForecast` memperkirakan kelelahan sebelum penyerang ditetapkan. Saat menyelesaikan serangan, mesin memakai kondisi aktual dan menetapkan kekuatan sebelum jendela aksi berikutnya. `strikeResult` menghitung pertahanan musuh sekali untuk kelompok, termasuk bantuan Ranged.
3. `defenseResult` memperhitungkan pembela dan Sentinel. Sebelum bayangan dibuka, pratinjau hanya memeriksa ada tidaknya kartu tertutup. Sesudahnya, mesin menghitung ulang pembela yang masih berada di meja, perubahan serangan, serta efek yang mengabaikan pertahanan. Animasi menerima hasil yang sama dengan penerapan luka.
4. [Uji hasil tanpa tampilan](tests/outcomes.cjs) menjalankan pilihan misi dan pertempuran nyata pada posisi uji untuk 1–4 pemain. Uji memeriksa nilai sebelum dan sesudah aksi, pembatasan kemajuan, Stand Together, perubahan akibat bayangan, dan nilai yang dikirim ke animasi. Membaca isi bayangan sewaktu pratinjau membuat uji gagal.

## Peta tanggung jawab

| Bagian | Lokasi saat ini | Tanggung jawab dan arah perbaikan |
|---|---|---|
| Data cetakan | [cards.json](cards.json), [expansions](expansions), [catalog.ts](src/engine/catalog.ts) | Nama, atribut, stok, identitas cetakan dan hubungan cetakan ulang. Gambar dapat berbeda walaupun efeknya sama. |
| Mesin umum | [src/engine](src/engine) | Tujuh fase, pilihan sah, pengacakan, giliran, statistik, pembatasan dan urutan respons. Fungsi yang dipakai beberapa paket tinggal di sini bila maknanya sama. |
| Efek kartu dan skenario | [src/cards](src/cards) | Syarat dan akibat khusus tiap kartu. Contoh [Lórien](src/cards/lorien.ts) dan [Durin](src/cards/durin.ts) memakai modul yang sama untuk solo dan kooperatif dengan operasi sesuai kursi. |
| Penghubung permainan | [engine.ts](engine.ts) | Menyusun sesi, menyambungkan kartu ke mesin dan menjalankan solo atau kooperatif. Masih memuat penyusunan dek, aturan, pembayaran dan kampanye. Pisahkan per tanggung jawab ketika menyentuh fitur itu. |
| Tampilan dan bantuan | [ui.js](ui.js), [table.js](table.js), [planning.js](planning.js), [forecast.js](forecast.js), [coach.js](coach.js) | Menggambar, menerangkan, meneruskan pilihan dan memberi saran berdasarkan pilihan sah. Pindahkan rumus yang menyangkut aturan ke mesin secara bertahap. |
| Jurnal dan simpanan | [journal.js](journal.js), [storage.js](storage.js) | Jurnal memeriksa format berkas dan menyusun kembali bab. Penyimpanan browser mengelola daftar simpanan dan penyimpanan otomatis. |
| Media | [art.js](art.js), [scenes.js](scenes.js), [assets](assets) | Memainkan gambar, animasi dan suara berdasarkan hasil mesin. Permainan harus tetap selesai saat semua media dimatikan. |

## Alur yang dituju

```mermaid
flowchart LR
  D[Data kartu dan skenario] --> G[Penghubung permainan]
  K[Efek kartu] --> G
  G --> S[Sesi mesin]
  S -->|Informasi sesuai kursi dan pilihan sah| U[Tampilan dan petunjuk]
  U -->|Kursi dan indeks pilihan| S
  S -->|Hasil aksi| A[Animasi dan suara]
  T[Simulasi tanpa layar] -->|Pilihan yang sah| S
  S -->|Hasil dan keputusan| T
  J[Jurnal] -->|Konfigurasi, versi aturan dan riwayat| S
```

## Tampilan per pemain dan pemulihan v1.5.4

- [session.ts](src/engine/session.ts) mengatur giliran dan memeriksa kursi serta indeks pilihan sebelum melanjutkan permainan. [seat-view.ts](src/engine/seat-view.ts) menyalin data yang boleh dilihat. Pada sesi tanpa layar, `viewFor(null)` memberi keadaan publik. Hanya kursi aktif yang mendapat kartu tangan dan pilihan lewat `viewFor(kursi)`.
- Tiap kartu tangan memiliki nomor salinan `u` serta indeks pilihan untuk keputusan saat itu. Identitas cetakan menentukan gambar. Saat kartu bisa diperiksa dalam jendela aksi, `detailFor(kursi, u)` memakai pemeriksaan yang sama dengan panel kartu. Hasilnya memuat biaya, perubahan bekal, keterangan dan sasaran. Saat tangan ditutup, panel dan data kartu yang tersimpan di layar dibersihkan.
- [prepareSession](engine.ts) menyalin konfigurasi dan riwayat, memilih versi aturan, lalu menjalankan [pemutaran ulang dan pemeriksaan](src/engine/checkpoint.ts) tanpa akses browser. Penanda yang tersedia diperiksa sebelum [displaySession](release.js) mengganti meja aktif. Impor jurnal dapat memeriksa beberapa bab tanpa mengganti meja. Urutan pilihan dan format simpanan tetap sama.
- [Uji sesi](tests/sessions.cjs) membandingkan keputusan sebelum dan sesudah memainkan kartu. [Uji jurnal](test-journal.cjs) mencakup pergantian pemain, kegagalan memuat dan pemulihan untuk 1–4 pemain. [Uji pembayaran](tests/payments.cjs) membedakan dua kartu identik dalam satu tangan.

Batas tahap ini ada pada panel tangan. Papan, animasi dan pendamping masih menggunakan sebagian data internal `S` dan `P`. Layar bergantian mengandalkan perangkat lokal yang dipercaya. Simpanan memuat konfigurasi dan urutan pilihan sehingga permainan dapat diputar ulang.

## Dek ekspansi v1.5.5

[Daftar paket](src/cards/starters.ts) menentukan urutan cetakan aktif, dek bawaan, pemetaan cetakan ulang dan modul aturan. Nomor cetakan di jurnal tetap sama. Setiap kartu baru harus memiliki pemetaan yang tepat agar aksi, syarat, dan sasaran mengikuti paketnya. Membaca katalog tidak mengaktifkan efek. Respons saat sekutu masuk diperiksa lintas paket karena karakter dari Core Set juga dapat memenuhi syarat.

| Operasi | Perilaku yang dipertahankan | Contoh uji |
|---|---|---|
| [Perubahan bekal](src/engine/cards.ts) | Pratinjau tetap murni. Perubahan aktual memeriksa saldo sebelum menulis. | Bifur dapat menerima bekal dari pemain lain. Tanpa sumber sah atau setelah dipakai ronde itu, aksinya tidak tersedia. |
| Masuk permainan | Solo dan kooperatif membedakan kartu yang dimainkan, dimasukkan lewat efek, dipinjam lewat Sneak Attack atau kembali dari buangan. | Nori merespons Dwarf yang dimainkan. Brok yang masuk melalui respons melewati pemicu tersebut. |
| Menyiapkan dan menyembuhkan | Kartu menentukan syarat, biaya dan jumlah. Pemulihan memeriksa respons Elrond sekali, termasuk bila sumbernya berasal dari paket lain. | Magic Ring menyembuhkan satu luka, Elrond dapat menyembuhkan satu lagi. Cram membutuhkan pahlawan lelah. |
| [Keluar dari permainan](src/cards/core/departures.ts) | Catat pengendali sebelum memulihkan pemilik dan membersihkan status. Urutan pelepasan perlengkapan dan respons tetap mengikuti mode permainan. | Defender of the Naith merespons sekutu Silvan yang pergi. Horn of Gondor hanya memberi bekal saat karakter hancur. |

**Kompatibilitas.** Jurnal menyimpan indeks keputusan. Versi aturan 16 memperbaiki dua pilihan tambahan saat Brok masuk melalui respons solo. Versi 15 dan sebelumnya mempertahankan urutan yang lama ketika memutar ulang bab tersebut. [Uji efek tanpa layar](tests/starter-effects.cjs) memutar ulang kasus yang sama dari acakan 10 dan memeriksa kedua urutan.

[Uji bersama dek](tests/starter-suite.cjs) membandingkan susunan dengan inventaris, statistik, stok, dek otomatis dan awal ronde. [Rekaman kemenangan](tests/durin-wins.cjs) memeriksa pemulihan di tengah permainan dan saat efek tertentu aktif. Pada rekaman E01 Dwarves, indeks 4, 14 dan 28 menguji penambang, transfer bekal dan Cram. Pada E01 Elves, indeks 45, 217 dan 223 menguji pembatalan The Tree People serta pengembalian dan masuknya kembali empat sekutu dari Host of Galadhrim.

## Urutan implementasi

| Tahap | Lingkup satu perubahan | Bukti selesai |
|---|---|---|
| 1. Biaya efektif · selesai | Satukan cara membaca biaya di `reason`, `reason2`, pratinjau dan tombol. Pisahkan perhitungan dari tindakan membayar. | Kasus pada tabel berikut lulus di solo dan kooperatif. Membuka detail berulang kali tidak menghabiskan diskon. |
| 2. Memainkan kartu · selesai | Satukan pemeriksaan bidang, keunikan, batas sekutu dan sasaran yang berulang pada `do_use` dan `use2`. Pertahankan pilihan pemilik, pengendali serta pemain pembayar. | Kartu yang sama dalam keadaan yang setara menghasilkan pilihan dan pembayaran yang sama. Rekan tidak membayar tanpa izin efek. |
| 3. Pratinjau dan petunjuk · selesai | Pindahkan perhitungan misi, serangan dan pertahanan yang masih ada di tampilan satu per satu. Gunakan hasil yang sama untuk papan dan saran. | Hasil sesuai pratinjau jika tidak ada efek baru. Bayangan tertutup tetap ditandai sebagai ketidakpastian. |
| 4. Sesi dan jurnal · selesai | Alihkan satu panel terlebih dahulu ke tampilan per kursi, mulai dari detail kartu tangan. Pisahkan pemuatan sesi dari penyimpanan browser. | Saat perangkat berpindah, tidak ada tangan sebelumnya. Simpan dan muat sebelum serta sesudah pilihan mengembalikan keputusan yang sama. |
| 5. Modul bersama · selesai | Satukan pemuatan dek, operasi bekal, masuk, siap, pulih dan keluar. | Uji berpasangan pada 1–4 pemain serta pemulihan saat efek aktif. |
| Paket berikutnya | Tambahkan Defenders of Gondor lalu Riders of Rohan per kelompok mekanisme. Pakai kembali operasi bekal dan keluar dari permainan bila syaratnya sama. | Setiap kelompok punya contoh sah dan terlarang, pemeriksaan solo dan 2–4 pemain, serta rekaman yang dapat diulang. |

Evaluasi setiap tahap sebelum melanjutkan. Bila satu perubahan memerlukan penulisan ulang seluruh meja, kecilkan lingkupnya. Pengujian kemenangan Elves yang tersisa bisa dilanjutkan setelah tahap biaya stabil.

### Kriteria tahap pertama

| Kasus | Hasil yang harus terlihat |
|---|---|
| Naith Guide tanpa diskon | Angka cetak, tombol, pratinjau dan pembayaran menunjukkan 2 bekal. |
| O Lórien! aktif | Angka cetak tetap 2. Tombol, pratinjau dan pembayaran menunjukkan 1. Sekutu Silvan berikutnya kembali ke harga normal setelah diskon dipakai. |
| Batal memilih atau sekadar membuka detail | Bekal, diskon, urutan dek dan riwayat aksi tetap sama. |
| Silvan Refugee seharga 1 | Biaya minimum tetap 1. |
| Erebor Guard dengan biaya alternatif | Tampilkan syarat membuang dua kartu. Jika kedua cara tersedia, jangan anggap pembayaran 2 sudah dipilih sebelum jawaban pemain. |
| Biaya X dan efek gratis | Bedakan nilai yang menunggu sasaran, biaya nol dan biaya yang bergantung pada pilihan tambahan. |
| Kooperatif | Periksa sumber bekal pemain yang membayar. Informasi privat rekan tidak diperlukan untuk menjelaskan diskon. |

Pada tahap ini, pertahankan urutan opsi karena jurnal lama menyimpan indeks. Tampilkan label baru tanpa menambah pilihan yang menggeser riwayat. Bila aturan memang memerlukan perubahan urutan, uji pemulihan versi lama secara terpisah.

## Cara memeriksa perubahan

Dari direktori proyek, jalankan pemeriksaan yang sesuai dengan bagian yang disentuh.

```sh
npm run typecheck
npm run build
node tests/payments.cjs
node tests/play.cjs
node tests/outcomes.cjs
node tests/sessions.cjs
node tests/starter-effects.cjs
node tests/durin.cjs
node tests/lorien.cjs
node tests/durin-wins.cjs
```

Untuk memeriksa tampilan Elves, jalankan `npm run build` sebelum `node tests/lorien.cjs`. Tes ini membaca HTML hasil build. Gunakan `npm test` untuk pemeriksaan lengkap dan `node tests/parity.cjs --verify-journals` untuk pemindahan jurnal lintas versi dengan riwayat Git tersedia.

## Yang bisa ditunda

Phaser, Lit, pnpm workspaces, Web Worker, server daring dan sistem mod menjawab kebutuhan khusus proyek Quin. Game kita masih menargetkan satu HTML offline. Pertimbangkan pemisahan proses bila pengukuran di perangkat menunjukkan simulasi menghambat tampilan. Pertimbangkan paket terpisah bila ada konsumen lain yang perlu memakai mesin secara mandiri.
