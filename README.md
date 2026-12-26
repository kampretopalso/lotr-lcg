# The Lord of the Rings · The Card Game · v1.1

Permainan kartu berbahasa Indonesia untuk 1–4 pemain di satu perangkat. Tersedia mode solo, kooperatif bergantian, tiga skenario, kampanye, penyusun dek, dan latihan satu ronde.

## Mulai

Unduh [HTML siap main](dist/LOTR-v1.1.html) dan buka di browser. Gambar, font, logika, dan efek audio sudah disematkan. Gunakan **Pengaturan → Uji efek** untuk pratinjau, atau ikuti [panduan latihan](PANDUAN.md). Data permainan tersimpan di browser pada alamat yang dipakai. Mengganti port atau membuka berkas HTML lain dapat membuat simpanan lama tidak terlihat.

## Versi 1.1

Lihat [hasil audit 17 temuan](AUDIT-1.1.md). Skenario yang sedang berjalan dari simpanan lama tetap memakai urutan keputusan lama. Mulai bab berikutnya atau ulangi skenario untuk memakai perbaikan aturan.

Seluruh 138 kartu memiliki ilustrasi. Buka **Koleksi kartu** dari menu awal atau lihat [panduan meja 3D, latar skenario dan audio](TAMPILAN-1.1.md).


Pilih **Mulai Permainan** untuk masuk ke latihan, permainan mandiri atau kampanye. Pilih **Simpan / Muat** untuk melanjutkan v0.9 atau v1.0 dari profil dan alamat yang sama. Simpanan browser dan berkas JSON kampanye solo didukung.

- [Panduan singkat dan cara melanjutkan v0.9](PANDUAN-SINGKAT.md)
- [Latihan satu ronde dan pintasan](PANDUAN.md)
- [Catatan rilis v1.0, hasil uji dan batasan](CATATAN-RILIS.md)

## Pengembangan

Jalankan dari direktori proyek dengan Node.js 22 atau lebih baru dan FFmpeg dengan libwebp di PATH. Pemain cukup membuka HTML.

```sh
node build.cjs
node live.cjs
```

Buka [server lokal](http://127.0.0.1:5197/). Jalankan kembali perintah build setelah mengubah sumber, lalu muat ulang halaman.

- `engine.js` menjalankan aturan dan mengirim hasil aksi ke tampilan. `cards.json` memuat data kartu.
- `ui.js`, `table.js` dan `hub.js` menangani permainan solo, kooperatif, dan menu.
- `scenes.js` dan `scenes.css` mengatur adegan dan putar ulang. Efek memakai salinan informasi publik selama satu aksi. Menarik kartu hanya mengirim jumlahnya.
- `realm.js` dan `realm.css` mengatur tampilan CSS 3D, galeri, dan pemutaran Web Audio dari MP3 di `assets/audio`.
- `pictures.cjs` memasangkan judul dengan JPEG di subfolder `assets/illustrations`. Hasil WebP dibuat di `.art-cache` untuk mempercepat build berikutnya. Lihat [indeks](assets/illustrations/index.csv).

## Pengujian setelah build

```sh
node check.cjs
node test8.cjs
node test9.cjs
node test-release.cjs
node test-release.cjs 0.9
node test-media.cjs
node test-scenes.cjs
node test-ui.cjs 2
node test-ui.cjs 3
node test-ui.cjs 4
node random.cjs 40
```

Biarkan HTML v0.9, v1.0 dan v1.1 tersedia di folder `dist`. Skrip `test-release.cjs` menjalankan kedua versi dengan penyimpanan simulasi terpisah dan membandingkan keadaan permainan setelah dimuat.

Pengujian meliputi aturan, urutan aksi, privasi tangan, simpan dan muat, perpindahan ronde, adegan dan kampanye. Periksa juga animasi serta keluaran suara di browser dengan **Uji efek**.

Proyek pribadi dengan materi kartu dan gambar yang disediakan untuk proyek ini. Lisensi font disimpan di `assets/fonts`.
