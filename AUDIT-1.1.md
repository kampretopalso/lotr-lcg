# Audit permainan v1.1

Seluruh 17 temuan dalam laporan pemain diperiksa terhadap mesin solo dan kooperatif, teks Inggris kartu Revised Core Set, Rules Reference, serta FAQ. Tabel ini membedakan bug yang diperbaiki, aturan yang dipertahankan, dan keputusan yang masih memerlukan konfirmasi.

## Cara mencoba hasilnya

Muat ulang halaman lalu pilih **Mulai Permainan**. Untuk mencoba perbaikan di tengah kampanye lama, lanjutkan ke bab berikutnya atau pilih **Ulangi skenario**. Mengulang akan memulai skenario dari awal. Buat salinan lebih dulu bila ingin mempertahankan posisi semula.

Simpanan lama merekam nomor pilihan. Jika urutan pilihan berubah, nomor yang sama bisa memainkan kartu lain. Karena itu, skenario yang sudah berjalan dari v0.9, v1.0, dan v1.1 sebelum audit memakai aturan kompatibilitas sampai skenario itu selesai atau diulang. Sebagian bug lama masih bisa terjadi di sana. Arsip menandai sesi lama yang masih berjalan. Ekspor kampanye solo menyimpan versi aturan untuk masing-masing bab.

## Keputusan per temuan

| ID | Hasil | Perilaku yang diuji atau ditinjau |
|---|---|---|
| 01 | Diperbaiki | Wolf Rider yang gugur dibuang sekali bersama bayangannya. Yang bertahan baru kembali ke atas dek setelah pertempuran berakhir, dengan luka dan status sementara dibersihkan. |
| 02 | Diperbaiki | Efek akhir fase Pemulihan kooperatif diselesaikan sebelum efek akhir ronde. Gandalf yang masuk melalui Sneak Attack kembali ke tangan. Beorn yang memakai bonus kembali ke dek. |
| 03 | Penafsiran sementara | Pursued by Shadow tidak mengirim Mendor ke tangan pemain. Jika hanya Mendor yang lelah, ia tetap di meja dan ancaman tidak naik. Lihat alasan di bawah. |
| 04 | Kooperatif diperbaiki | A Light in the Dark memindahkan musuh ke area ancaman. Mainkan sebelum musuh mulai menyerang untuk mencegah serangannya. Jika serangan sudah dimulai, selesaikan pembelaan, bayangan, dan luka sesuai [FAQ FFG](https://images-cdn.fantasyflightgames.com/ffg_content/lotr-lcg/support/LotR-FAQ.pdf#page=12). |
| 05 | Dipertahankan | Thalin memberi luka sebelum kata kunci musuh berlaku. Eastern Crows yang gugur seketika tidak memicu Surge, sesuai [klarifikasi Thalin dari FFG](https://www.fantasyflightgames.com/ffg_content/lotr-lcg/FAQ%20update/1.4/LOTR_FAQ_1.4_printer_friendly.pdf#page=1). |
| 06 | Diperbaiki | Respons ditawarkan menurut urutan pemain, dimulai dari pemain pertama. Jika pemain yang sama punya keduanya, A Test of Will ditawarkan lebih dahulu dan bisa dilewati. Eleanor membatalkan efek Saat Dibuka. Surge selesai sebelum kartu pengganti dibuka. Kartu pengganti tetap memeriksa kewajiban menjaga objektif. Lihat [FAQ Eleanor](https://www.lotr-lcg-quest-companion.gamersdungeon.net/home.html). |
| 07 | Diperbaiki | Mountains of Mirkwood tidak bisa dipilih saat dek pertemuan kosong karena biaya perjalanan tidak bisa dipenuhi. |
| 08 | Diperbaiki | Serangan bayangan Wolf Rider hanya mengizinkan satu pembela sekalipun Stand Together aktif. |
| 09 | Sebagian diperbaiki | Orc Guard kembali ke area ancaman karena A Light in the Dark di kedua mode. Saat seorang pemain tereliminasi, aturan Player Elimination mengembalikan musuh yang menghadapinya ke area ancaman. Kartu asal Orc Guard kembali ke buangan pemilik saat musuh itu dikalahkan. |
| 10 | Diperbaiki | Wargs memeriksa semua kartu bayangan termasuk tambahan dari Massing at Night. Satu bayangan tanpa efek sudah cukup. Tidak mendapat kartu sama sekali berbeda dari mendapat satu bayangan tanpa efek. |
| 11 | Sebagian diperbaiki | Maksimal empat Valor dapat diberikan, termasuk yang hilang bersama pahlawan. Appointed by Fate tetap dipasang saat persiapan. Pemain diberi tahu jika penerima akan ditawan. Teks kampanye bab 3 secara khusus menyatakan penawanan Mendor tidak membuatnya meninggalkan permainan, sehingga status tertawan tetap memenuhi syarat hadiah. |
| 12 | Dipertahankan | Respons yang pemicunya terpenuhi boleh digunakan saat persiapan. Aksi biasa tidak tersedia. Biaya tetap harus dibayar. Lihat [FAQ persiapan FFG](https://images-cdn.fantasyflightgames.com/ffg_content/lotr-lcg/FAQ%20update/2013-February/LOTR_FAQ_1.4.pdf#page=5). |
| 13 | Diperbaiki | Membatalkan sasaran sebelum membayar mempertahankan giliran pemain dan hitungan pemain yang sudah melewati aksi. |
| 14 | Diperbaiki | Menutup atau membatalkan editor mempertahankan mode otomatis. Susunan yang dibawa antarbab tetap dipertahankan dan ditandai sebagai dek bab sebelumnya. Gunakan Susun otomatis untuk menyesuaikannya lagi. |
| 15 | Diperbaiki | Stand Together dan Thicket of Spears hanya ditawarkan selama pertempuran dalam kumpulan kartu ini. Thicket hanya melindungi dari musuh yang sudah terlibat ketika efek dimainkan. Lórien’s Wealth mengecualikan dek kosong dan mematuhi Enchanted Stream. |
| 16 | Metadata diperbaiki | Driven by Shadow mendapat Surge hanya jika syaratnya terpenuhi. Label permanen dihapus. Data Inggris yang diberikan mencatat No di kolom unique untuk kartu 76 dan 90, sehingga kedua musuh itu tetap tanpa label Unik. |
| 17 | Diperbaiki | Arsip kooperatif menampilkan Tamat dan menyimpan jurnal tiga bab. Hadiah Mendor bisa diterima atau ditunda. Layar menang menampilkan skor tim dan poin kemenangan. Angka di lobi menghitung seluruh isi arsip. |

## Batas penafsiran Mendor

Rules Reference bagian Ownership and Control membedakan pengendali dari pemilik. Mendor masuk sebagai Objective-Ally milik skenario. Ia tidak punya tangan pemilik pemain yang bisa menerima kartu tersebut. Namun, ia masih sekutu lelah yang dikendalikan pemain pertama. Kalimat kedua pada kartu 117, Pursued by Shadow, memeriksa apakah pemain mengendalikan sekutu lelah.

- Jika ada sekutu biasa yang lelah, pilih satu untuk kembali ke tangan pemiliknya.
- Jika Mendor satu-satunya sekutu lelah, ia tetap di meja dan ancaman tidak berubah.
- Jika tidak ada sekutu lelah, ancaman naik 3.

Belum ditemukan putusan resmi khusus untuk pasangan kartu ini. Laporan awal menyarankan +3 ketika hanya Mendor yang lelah. Implementasi memeriksa kedua kalimat secara terpisah. Syarat kalah jika Mendor benar-benar meninggalkan permainan pada dua bab pertama tetap berlaku.

## Hasil verifikasi

- 29 kasus khusus audit lulus. Pengujian lama juga lulus, termasuk 73 kasus mesin dengan 451 pemeriksaan.
- 323 pemeriksaan pemuatan lulus di penyimpanan simulasi, terdiri dari 107 untuk v0.9, 108 untuk v1.0, dan 108 untuk berkas lokal v1.1 sebelum audit. Tidak ada simpanan pribadi yang ditimpa dalam pengujian.
- Kampanye tiga bab ditamatkan lewat pengujian otomatis solo dan kooperatif 2, 3, serta 4 pemain. Ekspor dan impor jurnal solo diuji juga untuk kampanye yang berpindah versi di antara bab.
- 360 simulasi acak kooperatif menyelesaikan 66.501 keputusan. Tujuannya mendeteksi permainan macet, kartu ganda, bekal negatif, dan perubahan hasil saat memuat ulang. Angka ini tidak mengukur keseimbangan permainan.
- Pemeriksaan latihan, privasi tangan, hasil permainan, 660 susunan dek otomatis, 138 ilustrasi, 32 berkas audio, dan pemutaran efek lulus. Pengujian ini tidak mencakup setiap kombinasi kartu atau seluruh perangkat fisik.

Perintah uji utama tersedia di README. Kasus khusus audit dijalankan melalui `node check.cjs`. Rute kampanye versi lama dipertahankan untuk menguji kompatibilitas.
