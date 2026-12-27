# Usulan pengembangan v1.2 sampai v2.0

**Target v2.0** · Satu aplikasi offline untuk bermain solo atau kooperatif 2–4 pemain, menyusun dek lintas produk, memindahkan progres tim dengan aman, dan menuntaskan perjalanan dari The Fellowship of the Ring hingga The Return of the King. Mirkwood Paths, Angmar Awakened, Dream-chaser dan Ered Mithrin tetap punya jurnal masing-masing.

Urutan ini merupakan usulan. Fitur ekspansi yang sudah bisa diuji berada di berkas The Dark of Mirkwood. Nomor versi berikut belum ditetapkan sebagai rilis resmi.

## Keputusan rilis v1.2

| Tahap dalam [roadmap awal](ROADMAP-1.2.md) | Status | Bukti dan tindak lanjut |
|---|---|---|
| 1 · Pratinjau | Lulus teknis | Uji misi, biaya, perlengkapan dan duel melalui `test-forecast.cjs`. |
| 2 · Pendamping setelah latihan | Lulus teknis | `test-coach.cjs` memeriksa saran legal. Dua pilihan setelah latihan masih perlu dinilai oleh pemula. |
| 3 · Serah perangkat | Lulus teknis | `test-team.cjs` dan `test-ui.cjs` memeriksa privasi, Sentinel, Ranged serta penerimaan dan penolakan bantuan. |
| 4 · Ringkasan dan pemulihan | Lulus teknis | `test-history.cjs` dan `test-release.cjs` mencakup riwayat dan pemulihan. Uji terbaru terhadap versi ekspansi memuat kembali 431 sesi dari v0.9 sampai v1.2. |
| 5 · Penerimaan dan rilis | **Masih RC1** | Panduan dan catatan rilis tersedia. Dua butir penerimaan belum bisa ditutup. |

**Sebelum memberi label final**, gunakan [lembar uji pemula](UJI-PEMULA-1.2.md) pada berkas v1.2 yang akan dirilis. Minimal empat dari lima pemula harus menyelesaikan ronde kedua dan menjelaskan satu perubahan angka tanpa arahan manusia. Uji bantuan Sentinel dan Ranged dalam kelompok, termasuk penolakan serta pemuatan saat giliran berpindah. Tinjau semua temuan yang berpotensi membuat permainan macet, mengubah hasil, merusak simpanan, atau membuka kartu privat. Perbaiki dan uji ulang sebelum menutup pemeriksaan terakhir.

## Urutan rilis yang diusulkan

| Versi | Hasil untuk pemain | Syarat selesai |
|---|---|---|
| **1.3** | The Dark of Mirkwood dan Mirkwood Paths lima bab. Dua skenario mandiri, mini-kampanye, dan kelanjutan dari jurnal inti. | [Tim 2–4 pemain menang dalam mode Mudah dan Standar](UJI-BAB-V.md). [Ekspor, pemulihan jurnal, luka serentak dan bayangan berantai](JURNAL-1.3.md) lulus pengujian otomatis. Berikutnya, uji penerimaan pemain dan publikasi setelah persetujuan. |
| **1.4** | Dwarves of Durin. Tambahkan filter kepemilikan produk, identitas cetakan, pilihan dek bawaan 50 kartu dan pahlawan alternatif. | Cocokkan semua baris MEC103 dengan stok dan teks. Uji bonus Dáin saat siap dan lelah, kartu terbuang dari dek, dan aturan unik untuk Glóin. |
| **1.5** | Defenders of Gondor, Elves of Lórien dan Riders of Rohan, bertahap per dek. Tampilkan saran kombinasi tanpa membocorkan tangan rekan. | Uji keempat dek bawaan dan dek campuran. Periksa syarat bekal Gondor, Silvan yang kembali ke tangan, dan sekutu Rohan yang keluar dari permainan. Cocokkan 128 baris cetakan dari empat paket. |
| **1.6** | Ekspor dan impor kooperatif, pemulihan lintas perangkat, dan pilihan urutan respons serentak. | Lanjutkan permainan pada keputusan yang sama tanpa menimpa sumber. Beri peringatan mengenai isi privat berkas. Uji Théodred dengan Aragorn, Legolas dengan Blade of Gondolin, dan kegagalan impor berkas rusak. |
| **1.7** | Angmar Awakened. Tambahkan pahlawan, misi sampingan, dan kampanye tersendiri. | Uji pemilihan misi aktif, penempatan kemajuan, Capture dan keselamatan tawanan. Pulihkan simpanan saat ada dua misi. |
| **1.8** | Dream-chaser. Tambahkan kapal, pelayaran, musuh yang menaiki kapal, dan lokasi yang belum dipetakan. | Uji pembagian kapal, Sailing, Boarding dan Uncharted untuk 1–4 pemain. Simpan dan lanjutkan ketika tantangan sedang berlangsung. |
| **1.9** | Ered Mithrin. Tambahkan harta terjaga, dek gua terpisah dan perjalanan kampanye. | Uji Guarded (X), Deep, pemisahan dek dan pencatatan harta. Pastikan aturan ini hanya aktif pada skenario yang memakainya. |
| **2.0** | Saga The Lord of the Rings dalam tiga bagian. Mulai dengan The Fellowship of the Ring, lanjutkan The Two Towers, lalu The Return of the King. | Setiap bagian harus bisa dimainkan sebelum disambungkan. Uji Ring-bearer, The One Ring, Hide, Defense, Mire, pergantian rombongan, konsekuensi antarbagian, dan pemulihan jurnal sampai Mount Doom. |

## Pekerjaan pertama setelah evaluasi v1.2

1. Selesaikan pemeriksaan v1.3 sebelum memperluas koleksi. Dalam kasus efek serentak, dahulukan yang bisa mengubah hasil menang atau kalah. Pertahankan versi aturan pada simpanan lama.
2. Mulai v1.4 dengan satu dek Dwarves of Durin. Gunakan identitas produk dan nomor cetakan untuk membedakan kartu yang judulnya sama. Tinjau catatan koreksi dalam [kajian inventaris](KAJIAN-EKSPANSI.md) sebelum mengaktifkan efek.
3. Untuk setiap paket, cocokkan teks asli, terjemahan, jumlah, persiapan, biaya, sasaran, waktu pemicu dan batas pemakaian. Rekam contoh legal dan ilegal, lalu uji simpan dan muat tepat sebelum dan setelah keputusan. Ulangi uji pada mode solo, 2–4 pemain, Mudah dan Standar jika disediakan skenario.

## Dasar aturan dan kebutuhan data

- **MEC101 dan The Dark of Mirkwood** menjadi acuan permainan dasar, mode Mudah dan kampanye. Buku The Dark of Mirkwood halaman 7 membedakan jurnal dua bab dari kelanjutan perjalanan lima bab.
- **MEC103–106** memuat panduan dan susunan dek pemula. Inventaris beserta sumber kartu sudah tersedia. Efek empat paket belum diaktifkan.
- **MEC107 dan 108**, **110 dan 111**, serta **114 dan 115** memasangkan perluasan pahlawan dan kampanye Angmar Awakened, Dream-chaser dan Ered Mithrin. **MEC109, 112, 113** menjadi acuan urutan Saga.
- Untuk MEC107–115, buku aturan yang diberikan cukup untuk merencanakan mekanisme. Sebelum implementasi, cocokkan inventaris dan teks setiap kartu, termasuk kedua sisi misi, efek bayangan, jumlah salinan serta pengecualian mode Mudah. Gambar dapat menyusul dengan bingkai yang sudah tersedia.

Mode daring dan mode Epic Multiplayer dengan dua meja memerlukan rancangan giliran, privasi dan pemulihan tersendiri. Keduanya berada di luar target awal v2.0.
