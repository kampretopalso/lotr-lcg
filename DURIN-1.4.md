# Dwarves of Durin · v1.4.0 uji

## Memulai

Buka [game offline](dist/LOTR-Dark-of-Mirkwood.html) dan pilih **Mulai Permainan**. Jika versi lama masih terbuka, simpan permainan dan muat ulang halaman.

- **Solo** — Pilih **Pakai dek Dwarves of Durin · 50 kartu**. Pilih skenario, lalu tekan **Mulai bermain**. Untuk belajar, coba Passage Through Mirkwood pada tingkat Mudah.
- **Kooperatif** — Buka kursi yang diinginkan. Pilih **Dwarves of Durin · 50** jika ketiga pahlawan tersedia. Untuk membagikan pahlawan ke kursi yang berbeda, gunakan **Ganti**.
- **Koleksi** — Centang Dwarves of Durin untuk menampilkan paket bersama Core Set. Pilihan tersimpan di browser. Menyembunyikan paket mempertahankan dek yang sudah disimpan. Pilihan paket untuk pengganti hero dicatat saat kampanye dimulai.
- **Nori** — Pilih Nori di kolom Spirit, lalu pilih pahlawan yang diganti. Coba mengganti Ori. Dek otomatis kini dapat memakai kartu Spirit seperti Zigil Miner. Untuk menyusun sendiri, buka **Edit dek otomatis**, pilih produk **Dwarves of Durin** lalu **Semua** untuk melihat 27 cetakan nonhero.
- **Jeda aksi** — Pilih **Rinci** jika ingin memakai aksi pada setiap kesempatan yang disediakan permainan. Mode Ringkas melewatkan sebagian jeda.

## Cara memainkan dek bawaan

Dáin Ironfoot, Ori dan Bifur memulai dengan 26 ancaman. Dek bawaan mengikuti halaman 8 panduan MEC103, dengan 25 sekutu, 13 perlengkapan dan 12 peristiwa. Nori dan kartu nomor 26–31 tersedia saat menyunting dek.

1. **Persiapan.** Bayar perlengkapan dari pahlawan dengan ikon yang cocok. Sekali per ronde, pemain mana pun dapat memindahkan satu bekal dari pahlawannya ke Bifur. Dengan tiga hero dan dua sekutu Dwarf di bawah kendalimu, Ori memberi satu kartu tambahan pada awal fase Bekal berikutnya.
2. **Menggali dek.** Pasang King Under the Mountain pada hero Dwarf. Lelahkan perlengkapan itu dan pilih kartu yang ingin kamu ambil. Jika kartu lainnya Hidden Cache, pilih pahlawanmu untuk mendapat dua bekal. Jika Ered Luin Miner, kamu bisa memasukkannya langsung. Membuang kartu dari tangan tidak memicu respons ini.
3. **Misi.** Biarkan Dáin siap. Selama ia siap, semua Dwarf yang sedang bermain, termasuk milik rekan, mendapat tambahan satu tekad dan satu serangan. Pratinjau menghitung hilangnya bonus jika Dáin ikut berangkat. Lure of Moria menyiapkan semua Dwarf dan peserta tetap ikut misi.
4. **Pertempuran.** Dori bisa menerima seluruh luka yang baru ditetapkan pada satu pahlawan. Erebor Guard memiliki Sentinel dan bisa membantu membela pemain lain. Erebor Record Keeper tidak boleh menyerang atau bertahan.

## Cetakan dan batas penggunaan

MEC103 berisi 31 cetakan dengan 82 salinan fisik. Erebor Hammersmith, Miner of the Iron Hills dan Gandalf juga ada di Core Set. Susunan dek menyimpan cetakan yang dipilih. Batas tiga kartu per judul berlaku bersama untuk semua cetakan. Stok dihitung per dek pemain. Magic Ring dibatasi satu per dek. Glóin sekutu dan Glóin pahlawan tidak dapat berada di meja bersamaan.

Teks dan angka mengikuti CSV pengguna, termasuk koreksi pada Dáin, Ered Luin Miner, Healing Herbs, Nori dan Dwarf Pipe. Kartu yang belum memiliki ilustrasi memakai bingkai dan ikon. Kartu dengan efek identik memakai aturan Core Set yang sama.

## Cakupan uji

- [Uji MEC103](tests/durin.cjs) mencocokkan susunan dengan inventaris, memeriksa efek dan batas kartu, serta menguji 340 kombinasi hero baru untuk dua gaya dek otomatis.
- Uji 40 pembukaan mencakup lima skenario, 1–4 pemain, Mudah dan Standar. Sesi dipulihkan sebelum dan sesudah permainan kartu pertama serta saat mencapai ronde berikutnya atau hasil akhir. Uji ini tidak mengukur tingkat kemenangan dek.
- [Uji jurnal](test-journal.cjs) memeriksa pemindahan dek serta pilihan koleksi kampanye untuk 1–4 pemain. [Audit](scripts/audit-135.cjs) membandingkan 16 kemenangan lama dengan v1.3.6 pada koleksi Core yang sama.

Jalankan `npm test`, `node tests/parity.cjs --verify-v13`, `node tests/parity.cjs --verify-journals` dan `npm run audit:engine` dari folder proyek. Perbandingan historis memerlukan riwayat Git lokal.
