# v1.3.3 · Alur bersama solo dan kooperatif

## Untuk pemain

Buka [permainan offline](dist/LOTR-Dark-of-Mirkwood.html). Pilih solo atau kooperatif 2–4 pemain seperti biasa. Di meja kooperatif, bendera menandai pemain pertama. Pemain yang perlu mengambil keputusan bisa berbeda karena sedang mendapat kesempatan membantu.

- Saat perangkat berpindah, periksa nomor pemain di layar serah perangkat. Pemain yang dituju membuka tangannya sendiri.
- **Sentinel** memberi kesempatan membela rekan saat serangan belum dibela. **Ranged** memberi kesempatan ikut menyerang musuh yang terlibat dengan rekan. Pilih karakter yang siap dan memenuhi syarat atau lewati kesempatan itu.
- Saat memuat simpanan kooperatif, layar kembali terkunci. Untuk memindahkan kampanye ke berkas HTML baru, ekspor jurnal dari versi lama dan gunakan **Impor jurnal → Simpan salinan** pada versi baru.

## Lingkup perubahan

[Pengatur ronde](src/engine/flow.ts) menjalankan pembukaan, tujuh fase, giliran persiapan menurut urutan pemain yang masih aktif, serta penyelesaian skenario. Setiap fase dapat menerima langkah tambahan sesudah transisi dan sesudah aksi utama. Akhir skenario menghentikan sisa langkah. Kesalahan lain diteruskan agar bisa diperiksa.

[Pengelola sesi](src/engine/session.ts) menyimpan posisi permainan dan keputusan yang menunggu jawaban. Pilihan di luar giliran atau nomor pilihan yang salah ditolak sebelum permainan maju. Tampilan pemain memuat jumlah kartu rekan dan jumlah bayangan tertutup. Hanya pemain yang sedang memutuskan mendapat rincian tangan dan pilihan. Layar serah perangkat memakai informasi publik.

Di [engine.js](engine.js), `openSession(config, bookmark)` membuat salinan konfigurasi dan menjalankan sesi terpisah. Gunakan `viewFor(null)` untuk membaca meja tanpa tangan, `viewFor(seat)` untuk tampilan kursi tertentu, dan `respond(seat, index)` untuk menjawab. Penomoran kursi dan pilihan dimulai dari nol. Sesi terpisah tidak memutar efek suara atau animasi di meja yang sedang ditampilkan.

Antarmuka tetap menampilkan satu permainan. Pemisahan sesi dipakai untuk menjalankan simulasi berselang-seling dalam satu aplikasi. Perlindungan tangan berlaku untuk pemakaian bergantian di satu perangkat. Aplikasi lokal masih memegang seluruh data permainan.

Efek khusus solo dan tim masih memakai fungsi masing-masing. Selama satu langkah sinkron, kode lama membaca meja sesi melalui `S`. Setelah simulasi, meja dan penerima efek visual sebelumnya dipulihkan. Penyatuan perhitungan statistik dan waktu pemicu efek dijadwalkan pada v1.3.4.

## Hasil pengujian

| Pemeriksaan | Hasil |
|---|---|
| `npm test` | 29 kelompok pemeriksaan lulus, termasuk 431 pemulihan dari v0.9 hingga v1.2. |
| [Sesi berselang-seling](tests/sessions.cjs) | Solo dan 2, 3, 4 pemain menang dalam 727 keputusan. Setiap tampilan dicocokkan dengan permainan terpisah. Sesi kelima di layar tetap utuh. |
| [Serah perangkat](test-team.cjs) | Sentinel, Ranged, lewati bantuan, beberapa penolong dan muat ulang tetap berfungsi. |
| `node tests/parity.cjs --verify-v13` dan pembanding dalam `npm test` | Tujuh kemenangan dan 1.067 keputusan sesuai acuan v1.3. |
| `node tests/parity.cjs --verify-journals` | 21 jurnal dari v1.3, v1.3.1 dan v1.3.2 dipindahkan di tengah bab I dan dilanjutkan sampai menang. Pengujian ini memerlukan riwayat Git ketiga versi. |
| Chrome offline | Ekspor dan impor dari v1.3.2 untuk 1–4 pemain mempertahankan posisi dan tangan. Uji kooperatif memuat ulang pada pergantian tahap bab V. |

### Mirkwood Paths, bab V mode Standar

Uji otomatis memakai rekaman keputusan [kampanye Standar](routes-standard.json). Keempat bab sebelumnya diselesaikan lewat mesin permainan. Pada bab V, pengujian memakai kontrol permainan di Chrome dan memeriksa pergantian pemain.

| Pemain | Keputusan | Pembukaan layar terkunci | Ronde kemenangan | Bab tercatat |
|---|---:|---:|---:|---:|
| 2 | 388 | 166 | 7 | 5 |
| 3 | 586 | 269 | 8 | 5 |
| 4 | 788 | 391 | 8 | 5 |
