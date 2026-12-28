# Katalog kartu universal · v1.3.2

Buka [game offline](dist/LOTR-Dark-of-Mirkwood.html) dan pilih **Koleksi kartu**. Kamu juga bisa membukanya di tengah permainan solo melalui menu tanpa mengubah giliran.

## Mencari dan membandingkan kartu

1. Pilih produk, jenis, bidang atau status. Filter bisa digabung. Jumlah cetakan dan salinan di atas hasil akan mengikuti pilihanmu.
2. Ketik nama, sifat, atau kode. Pencarian `dain` menemukan Dáin Ironfoot tanpa harus mengetik aksen. Pilih **Hero** untuk melihat 73 cetakan dari 58 nama hero. Pilih **Aktif** untuk membatasi hasil pada 12 hero yang sudah bisa dimainkan.
3. Buka kartu untuk membaca statistik dan teks efek. Jika ada kartu lain dengan judul sama, pilih salah satu di bagian bawah. **‹ Koleksi** kembali ke hasil pencarian. **Atur ulang** menghapus filter.

| Coba cari | Yang bisa diperiksa |
|---|---|
| Dáin Ironfoot | Versi Leadership di MEC103 dan Spirit di MEC114 memiliki kemampuan berbeda. |
| Glóin | Hero inti dan sekutu MEC103 adalah karakter unik yang sama. Keduanya tidak bisa sekaligus berada di meja. |
| A Test of Will | Tiga cetakan dengan aturan sama. Stok 3 + 2 + 2 menjadi 7 salinan di seluruh katalog. Batas dek tetap 3 salinan per judul. |
| MEC113-001 | Dua kartu berbeda memiliki nomor cetak 1. Kode lengkap membedakan Aragorn dan Frodo Baggins. |

**Aktif** berarti cetakan sudah terintegrasi dalam permainan. Kartu pertemuan, misi dan kampanye tetap mengikuti skenario masing-masing. **Pratinjau** hanya untuk dibaca. Sebanyak 1.004 cetakan ekspansi memiliki teks sumber bahasa Inggris dan bingkai sementara bila ilustrasi belum tersedia. Jumlah salinan menunjukkan stok dari data produk, bukan koleksi pribadi pemain.

## Isi 15 berkas sumber

| Produk | Cetakan | Salinan | Cetakan hero | Status |
|---|---:|---:|---:|---|
| MEC101 · Revised Core Set | 138 | 313 | 12 | Aktif |
| MEC102 · The Dark of Mirkwood | 51 | 80 | 0 | Aktif |
| MEC103 · Dwarves of Durin | 31 | 82 | 4 | Pratinjau |
| MEC104 · Elves of Lórien | 31 | 82 | 4 | Pratinjau |
| MEC105 · Defenders of Gondor | 34 | 82 | 5 | Pratinjau |
| MEC106 · Riders of Rohan | 32 | 82 | 4 | Pratinjau |
| MEC107 · Angmar Awakened Hero Expansion | 75 | 209 | 8 | Pratinjau |
| MEC108 · Angmar Awakened Campaign Expansion | 39 | 45 | 0 | Pratinjau |
| MEC109 · The Fellowship of the Ring | 175 | 329 | 7 | Pratinjau |
| MEC110 · Dream-chaser Hero Expansion | 75 | 209 | 8 | Pratinjau |
| MEC111 · Dream-chaser Campaign Expansion | 79 | 81 | 0 | Pratinjau |
| MEC112 · The Two Towers | 156 | 331 | 6 | Pratinjau |
| MEC113 · The Return of the King | 162 | 335 | 7 | Pratinjau |
| MEC114 · Ered Mithrin Hero Expansion | 75 | 209 | 8 | Pratinjau |
| MEC115 · Ered Mithrin Campaign Expansion | 40 | 46 | 0 | Pratinjau |
| **Total** | **1.193** | **2.515** | **73** | **189 aktif** |

Angka mengikuti baris pada CSV yang disediakan. Data kampanye MEC108, MEC111 dan MEC115 belum mencakup kartu misi utama bertipe Quest. Identifikasi cetakan ulang memakai kecocokan atribut dan teks aturan yang dinormalisasi, ditambah beberapa pasangan yang diperiksa secara khusus. Perbedaan redaksi lain bisa tampil sebagai versi tersendiri sampai audit ekspansinya.

## Simpanan dan kompatibilitas

Berkas HTML baru dapat membuka penyimpanan browser yang berbeda jika alamatnya berubah. Untuk berpindah versi, buka **Simpan / Muat → Ekspor** pada versi awal, lalu pilih **Impor jurnal → Simpan salinan** di v1.3.2. Buka salinan itu melalui **Muat**. Jurnal lama tetap menggunakan urutan kartu dan keputusan aslinya.

- [Katalog TypeScript](src/engine/catalog.ts) memisahkan judul untuk aturan unik, versi efek, dan kode cetakan. [Setiap kartu di meja](src/engine/cards.ts) memiliki nomor salinan sendiri selama permainan.
- Daftar yang bisa dimainkan berasal dari kartu yang telah diimplementasikan. Pemetaan memakai nomor sumber dan memeriksa judul serta tipe. Nomor urut cetakan pada CSV tidak menggantikan indeks lama di simpanan.
- [Data katalog](expansions/catalog.json) sudah disertakan. Untuk membuatnya lagi dari sumber asli, jalankan `python scripts/catalog.py "folder-csv"` dengan folder berisi 15 berkas `*_cards.csv`, lalu `npm run build`.
- `npm test` memeriksa katalog dan pemulihan versi lama. Uji khusus `node tests/parity.cjs --verify-journals` mengambil HTML dari commit `214078b` dan `0ae1c8a`, mengekspor jurnal di tengah bab I, mengimpor ke versi sekarang, lalu memeriksa kelanjutan sampai menang. Uji ini memerlukan kedua commit di riwayat Git.
