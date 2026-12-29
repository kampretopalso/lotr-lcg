# v1.5 · Elves of Lórien

## Mulai bermain

Buka [game offline](dist/LOTR-Dark-of-Mirkwood.html). Untuk mencoba dek ini pertama kali, pilih **Solo → Pakai dek Elves of Lórien · 50 kartu → Passage through Mirkwood → Mudah**. Jika tombol dek tidak muncul, aktifkan **Elves of Lórien** di baris Koleksi.

Dalam permainan kooperatif, pilih jumlah pemain, pilih kursi, lalu tekan **Elves of Lórien · 50**. Pemain lain dapat memakai Dwarves of Durin atau dek sendiri. Satu hero hanya boleh dipakai oleh satu pemain. Saat diminta memilih respons, cek nama pemain sebelum menyerahkan perangkat.

Dek bawaan dimulai dengan ancaman **29**. Sesuai panduan MEC104 halaman 8, Celeborn, Galadriel dan Haldir of Lórien membawa 27 sekutu, 10 perlengkapan dan 13 peristiwa. Elrond tersedia sebagai pengganti di bidang Lore. Gunakan **Edit dek** dan filter produk Elves of Lórien untuk mencari Vilya atau kartu cadangan lainnya. Mengganti hero dapat mengubah susunan dek otomatis.

## Coba satu ronde

1. **Bekal dan Persiapan.** Periksa biaya sekutu. Jika punya O Lórien!, pasang pada pahlawan dan aktifkan sebelum memainkan sekutu Silvan. Pengurangan 1 bekal berlaku untuk sekutu Silvan berikutnya pada fase itu, dengan biaya minimum 1.
2. **Pilih respons.** Saat Naith Guide masuk, gunakan Celeborn untuk menambah 1 tekad, serangan dan pertahanan Naith Guide sampai akhir ronde. Dengan respons Naith Guide, pilih Celeborn agar ia bisa ikut misi tanpa lelah. Kedua respons bisa digunakan.
3. **Misi.** Kirim Celeborn dan Naith Guide. Selama Galadriel berada di bawah kendalimu, sekutu yang baru masuk ronde ini tetap siap saat ikut misi. Galadriel sendiri tidak bisa ikut misi, menyerang atau bertahan. Jika Nenya sudah terpasang, kamu bisa melelahkan keduanya untuk menambahkan tekad Galadriel kepada satu peserta. Pilihan lain adalah melelahkan Galadriel untuk menurunkan ancaman pemain pilihanmu 1 dan membantunya menarik kartu.
4. **Perjalanan dan Pertemuan.** Bila aman, biarkan rekan menghadapi musuh. Jika belum ada musuh yang terlibat denganmu sepanjang ronde ini, Haldir dapat memakai aksi khususnya pada fase Pertempuran. Musuh yang sudah terlibat lalu dikalahkan tetap diperhitungkan.
5. **Pertempuran.** Gunakan Haldir untuk menyerang musuh di area ancaman atau yang menghadapi rekan. Jika aksi khususnya tidak tersedia, Haldir yang siap masih bisa membantu dengan Ranged. Defender of the Naith memiliki Sentinel untuk membela rekan. Feigned Voices dapat mengembalikan sekutumu ke tangan untuk mencegah serangan terhadap pemain lain.
6. **Pemulihan.** Silvan Tracker dapat menyembuhkan satu luka ketika karakter Silvan menjadi siap pada fase ini. Bonus Celeborn berakhir. Ronde berikutnya, mainkan kembali sekutu yang kembali ke tangan untuk memakai responsnya lagi.

## Interaksi yang perlu diperhatikan

- **The Tree People** memasukkan sekutu dari lima kartu teratas. **Host of Galadhrim** memainkan kembali sekutu dari tangan. Hanya cara kedua yang memenuhi syarat respons Rúmil. The Tree People dibatasi satu salinan per pemain per fase.
- **Silvan Refugee** wajib dibuang saat karakter meninggalkan permainan, termasuk ketika kembali ke tangan. Jika Host mengembalikan seluruh kelompok sekaligus, Refugee dalam kelompok tersebut ikut kembali ke tangan.
- **Elrond** bisa membayar sekutu dari bidang lain. Vilya menambahkan ikon Spirit. Elrond dapat menambah 1 pemulihan jika masih ada luka setelah efek penyembuhan lain.
- **Gandalf**, **Henamarth Riversong**, dan **A Test of Will** menggunakan ilustrasi cetakan masing-masing. Batas tiga salinan per judul tetap berlaku untuk gabungan cetakan.

## Hasil uji lokal

Semua 31 cetakan MEC104 aktif. Pemeriksaan mencakup dek asli, stok, kombinasi hero, pemilihan sasaran, perbedaan antara masuk permainan dan dimainkan dari tangan, bantuan lintas pemain, serta ekspor dan impor jurnal 1–4 pemain. Uji satu ronde mencakup 5 skenario × 2 tingkat kesulitan × 4 jumlah pemain, dengan 120 pemulihan sesi.

Tabel menunjukkan jumlah pemain yang sudah memiliki rekaman kemenangan penuh tanpa eliminasi. Angka 1 berarti solo. Tanda — berarti belum ada rekaman menang untuk tingkat tersebut.

| Skenario | Mudah | Standar |
|---|---|---|
| Passage through Mirkwood | 1, 2, 3, 4 | 1, 2, 3, 4 |
| Journey Along the Anduin | 2, 3, 4 | 2, 3 |
| Escape from Dol Guldur | 3 | — |
| The Oath | 1, 2, 3 | 1 |
| The Caves of Nibin-Dûm | 1 | — |

Ada 19 rekaman kemenangan dari 40 kombinasi, mencakup 5.559 pilihan. Pemain pertama selalu memakai dek bawaan Elves. Rekaman mengulang pengacakan dan pilihan yang ditawarkan permainan dari awal. Tidak ada pengaturan tangan, perubahan nyawa atau lompatan tahap selama pemutaran ulang.

Jalankan `npm test` untuk mengulangi pemeriksaan. [Uji interaksi](tests/lorien.cjs) menggunakan posisi meja yang disiapkan khusus. [Rekaman kemenangan](tests/lorien-wins.json) diuji terpisah bersama 40 rekaman Dwarves of Durin. Hasil ini belum mencakup seluruh kemungkinan urutan efek dan kemenangan pada 21 kombinasi lainnya.
