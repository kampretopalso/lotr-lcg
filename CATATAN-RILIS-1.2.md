# The Lord of the Rings · v1.2 RC1

**Kandidat rilis untuk uji pemain.** [Mainkan offline](dist/LOTR-v1.2.html) · [Panduan singkat](PANDUAN-1.2.md) · [Uji penerimaan](UJI-PEMULA-1.2.md)

## Yang berubah sejak v1.1

- **Pratinjau keputusan** memperlihatkan perkiraan serangan, pertahanan, misi, bekal dan perlengkapan. Kartu bayangan tertutup tetap rahasia.
- **Pendamping** menawarkan langkah yang sah, alasan, serta konsekuensi sesuai kondisi meja. Setelah latihan kamu bisa melanjutkan dengan petunjuk atau bermain mandiri.
- **Kooperatif** menjelaskan kapan menyerahkan perangkat serta siapa yang menerima, menolak, atau memberi bantuan Sentinel dan Ranged.
- **Ringkasan per ronde** memisahkan kemajuan lokasi dan misi, mencatat luka, pemulihan, musuh yang dikalahkan serta ancaman dan bekal per pemain. Buka fase untuk melihat peristiwa dan perubahan angka. Riwayat tetap bisa dilihat dari hasil permainan.
- **Pemulihan sesi** menampilkan fase, pilihan tertunda dan penanda aturan lama bila berlaku. Dalam kooperatif tangan tetap tertutup sampai pemilik giliran membukanya. Ringkasan dibuat kembali dari keputusan yang disimpan.

## Pemeriksaan teknis

| Pemeriksaan | Hasil pada RC1 |
|---|---|
| Skenario mandiri | 48 kombinasi hingga selesai, dari 1–4 pemain × tiga skenario × dua tingkat kesulitan × dua tingkat rincian. Sebanyak 16.024 saran diperiksa. Pengulangan pilihan yang sama tanpa bantuan menghasilkan keadaan dan ringkasan yang sama. |
| Kampanye | Tiga bab selesai untuk setiap jumlah pemain. Ekspor dan impor jurnal solo diperiksa. |
| Pemuatan ulang | Lulus 431 pemeriksaan memakai simpanan uji. Sebanyak 107 dari v0.9 dan masing-masing 108 dari v1.0, v1.1 dan v1.2. |
| Interaksi | Permintaan dan penolakan bantuan, urutan beberapa penolong, pergantian pemain, muat ulang di tengah bantuan, privasi, pembatalan dan navigasi ringkasan lulus. |
| Regresi | 29 pemeriksaan audit v1.1 lulus. Sebanyak 360 simulasi acak menjalankan 66.501 keputusan. Simulasi ini menguji kelancaran alur dan tidak mengukur tingkat kesulitan. |
| Tampilan offline | Chrome dengan ukuran simulasi dari 360 × 740 hingga 1366 × 768, termasuk 844 × 390 dan 1024 × 768. Ringkasan juga diuji dengan suara dan animasi mati. Belum diuji langsung di setiap perangkat atau Safari. |

## Batasan dan syarat rilis final

1. Uji langsung lima pemula belum dilakukan. Target minimal empat orang menyelesaikan ronde kedua tanpa arahan manusia dan mampu menjelaskan satu perubahan angka. Kelompok juga perlu mencoba Sentinel dan Ranged. Tinjau masalah kritis sesudah uji tersebut.
2. Ringkasan menampilkan perubahan bersih bekal per fase. Untuk rincian pembayaran dan efek beruntun, lihat riwayat permainan. Efek tertentu yang melukai karakter tanpa serangan hanya mencantumkan penerima dan jumlah luka.
3. Beberapa respons serentak di kooperatif masih memakai urutan tetap. Théodred ditawarkan sebelum Aragorn, dan saat Legolas membawa Blade of Gondolin responsnya ditawarkan dahulu. Urutan bisa berpengaruh saat bekal terbatas atau misi berganti tahap. Versi ini mempertahankan urutan keputusan untuk pemuatan simpanan. [Penafsiran sementara Mendor dan Pursued by Shadow](AUDIT-1.1.md) tetap berlaku.
4. Simpanan lokal mengikuti profil browser dan alamat. Pemindahan jurnal lintas perangkat tersedia untuk kampanye solo. Layar tertutup kooperatif menghindari pandangan sekilas dan tidak memeriksa identitas pemain.
5. [The Dark of Mirkwood dan empat dek](KAJIAN-EKSPANSI.md) sudah memiliki inventaris teruji. Skenario, terjemahan dan efek baru belum aktif di v1.2.
