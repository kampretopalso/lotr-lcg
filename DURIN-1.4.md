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

Teks dan angka mengikuti CSV pengguna, termasuk koreksi pada Dáin, Ered Luin Miner, Healing Herbs, Nori dan Dwarf Pipe. Semua 31 cetakan memiliki ilustrasi yang bisa dilihat secara offline. Gandalf, Erebor Hammersmith dan Miner of the Iron Hills menampilkan ilustrasi sesuai cetakan yang dipilih hingga saat dimainkan. Kartu dengan efek identik memakai aturan Core Set yang sama.

## Hasil uji lima skenario

Angka di tiap kolom menunjukkan ronde saat menang, berurutan untuk **solo / 2 / 3 / 4 pemain**. Setiap permainan dimulai dari persiapan skenario mandiri. Pemain pertama selalu memakai Dáin Ironfoot, Ori, Bifur dan 50 kartu dek bawaan Dwarves of Durin.

| Skenario | Mudah | Standar |
| --- | --- | --- |
| Passage Through Mirkwood | 4 / 3 / 3 / 2 | 5 / 3 / 3 / 3 |
| Journey Along the Anduin | 5 / 3 / 4 / 4 | 6 / 5 / 5 / 5 |
| Escape from Dol Guldur | 8 / 5 / 5 / 5 | 7 / 5 / 6 / 5 |
| The Oath | 7 / 5 / 5 / 4 | 6 / 6 / 3 / 5 |
| The Caves of Nibin-Dûm | 8 / 8 / 9 / 9 | 7 / 8 / 10 / 12 |

[Uji ulang](tests/durin-wins.cjs) memutar [40 rekaman kemenangan](tests/durin-wins.json) melalui sesi baru. Setiap rekaman menyimpan acakan awal, rekan, dek khusus bila ada, dan pilihan dari menu yang disediakan mesin. Seluruh 12.640 pilihan diterima. Semua pemain masih ikut saat menang, meskipun beberapa pahlawan gugur. Uji dilakukan otomatis dengan beberapa percobaan dan penyesuaian taktik. Hasil ini menunjukkan satu cara menang per kombinasi dan tidak mengukur peluang menang.

### Susunan untuk The Caves of Nibin-Dûm Standar

Hanya pada tiga permainan kooperatif ini rekan memakai dek khusus. Untuk dua pemain, gunakan P1 dan P2. Tambahkan P3 lalu P4 sesuai jumlah pemain. Setiap dek pendamping berisi tiga salinan tiap judul di bawah, kecuali kartu terakhir yang berjumlah dua. Pilih Gandalf dan Erebor Hammersmith dari Dwarves of Durin serta Miner of the Iron Hills dari Core Set.

- **P2 · Éowyn, Nori, Beravor** — Northern Tracker, Hasty Stroke, A Test of Will, Unexpected Courage, Gandalf, Erebor Record Keeper, Ered Luin Miner, Ered Nimrais Prospector, Erebor Hammersmith, Zigil Miner, Erebor Guard, Miner of the Iron Hills, Secret Paths, Radagast's Cunning, Wandering Took, The Galadhrim's Greeting, 2× Lórien Guide.
- **P3 · Thalin, Théodred, Denethor** — Snowbourn Scout, Steward of Gondor, Sneak Attack, Veteran Axehand, Gondorian Spearman, Feint, Erebor Record Keeper, Ered Luin Miner, Ered Nimrais Prospector, Erebor Hammersmith, Miner of the Iron Hills, Gandalf, Cram, A Very Good Tale, Lure of Moria, Longbeard Elder, 2× Faramir.
- **P4 · Gimli, Legolas, Glóin** — Snowbourn Scout, Steward of Gondor, Sneak Attack, Veteran Axehand, Gondorian Spearman, Feint, Horseback Archer, Gandalf, Cram, A Very Good Tale, Lure of Moria, Longbeard Elder, Guard of the Citadel, Longbeard Orc Slayer, Faramir, Blade of Gondolin, 2× Dwarven Axe.

Saat menghadapi Goblin Chieftain di tahap IV, usahakan punya 12 kemajuan sebelum ia menyerang. Dengan begitu, tim bisa membayar 4 kemajuan agar ia tetap terlibat dan masih punya 8 kemajuan untuk melukainya. Biarkan Dáin siap agar Dwarf lain mendapat bonus serangan. Dalam uji empat pemain, P4 melewatkan serangan sendiri dan menyertakan Legolas saat P1 menyerang lewat **Bantu dengan Ranged**.

### Perbaikan selama uji

- Petunjuk Durin's Song, Radagast's Cunning dan Secret Paths memilih sasaran yang sah. Saran misi dan serangan memperhitungkan hilangnya bonus ketika Dáin kelelahan.
- Jika Cracked Pillar muncul lagi pada tahap IV setelah pengocokan ulang, lokasi itu bisa diserang pemain pertama dan menerima kemajuan di area ancaman. Menjelajahinya lagi tidak mengulang tahap IV atau menambah Goblin Chieftain kedua.
- Kartu cetak ulang mempertahankan ilustrasinya ketika dimainkan, diperiksa atau muncul dalam animasi.

## Cakupan uji

- [Uji MEC103](tests/durin.cjs) mencocokkan susunan dengan inventaris, memeriksa efek dan batas kartu, serta menguji 340 kombinasi hero baru untuk dua gaya dek otomatis.
- Uji 40 pembukaan mencakup lima skenario, 1–4 pemain, Mudah dan Standar. Sesi dipulihkan sebelum dan sesudah permainan kartu pertama serta saat mencapai ronde berikutnya atau hasil akhir. Uji ini tidak mengukur tingkat kemenangan dek.
- [Uji jurnal](test-journal.cjs) memeriksa pemindahan dek serta pilihan koleksi kampanye untuk 1–4 pemain. [Audit](scripts/audit-135.cjs) membandingkan 16 kemenangan lama dengan v1.3.6 pada koleksi Core yang sama.

Jalankan `npm test`, `node tests/parity.cjs --verify-v13`, `node tests/parity.cjs --verify-journals` dan `npm run audit:engine` dari folder proyek. Perbandingan historis memerlukan riwayat Git lokal.
