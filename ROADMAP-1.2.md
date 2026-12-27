# Roadmap v1.2 · Dari latihan ke bermain mandiri

**v1.2 RC1 · Tahap 1–4 tersedia** · Berdasarkan [v1.1 hasil audit](https://github.com/kampretopalso/lotr-lcg/commit/32e3db48873590a6ecbb8ad0e6a7d9b227bff867). [Pratinjau keputusan](PRATINJAU-1.2.md) mencakup serangan, pertahanan, misi, pembayaran bekal, dan pemasangan perlengkapan di mode solo dan kooperatif. [Pendamping setelah latihan](PETUNJUK-1.2.md) tersedia untuk 1–4 pemain. [Pergantian pemain dan bantuan](KOOPERATIF-1.2.md) sudah tersedia untuk 2–4 pemain. Tahap 4 menambahkan ringkasan ronde dan pemulihan sesi. Uji teknis tahap 5 selesai. [Uji penerimaan pemain](UJI-PEMULA-1.2.md) masih terbuka.

**Tujuan rilis** · Setelah latihan, pemain baru bisa menuntaskan ronde kedua sendiri, memperkirakan akibat pilihannya, dan tahu kapan rekan dapat membantu. Pemain berpengalaman tetap bisa bermain dengan jumlah klik yang sama saat bantuan dimatikan.

**Evaluasi terbaru** · Tahap 1–4 dan pemeriksaan teknis tahap 5 lulus. Dua butir terakhir tetap terbuka sampai uji pemula dan tinjauan temuan selesai. [Hasil uji bab V](UJI-BAB-V.md) berlaku untuk versi ekspansi. Lihat [usulan urutan pengembangan sampai v2.0](ROADMAP-2.0.md).

## Kenapa ini dulu?

v1.1 sudah menyediakan latihan satu ronde, saran solo, pendar kartu, angka pertempuran, riwayat, dan putar ulang efek. Langkah berikutnya ialah menghubungkan ketiganya saat pemain ragu. Sebelum memilih, pemain bisa melihat dampaknya. Setelah memilih, ia bisa melihat apa yang mengubah hasilnya. Saat giliran berpindah, rekannya bisa memahami apa yang perlu dilakukan.

## Urutan pengerjaan

| Tahap | Yang pemain rasakan | Syarat untuk lanjut |
|---|---|---|
| 1. Pratinjau keputusan solo | Saat memilih kartu, peserta misi, pembela, atau penyerang, lihat perubahan angka dan karakter yang masih siap. Mulai dari Passage Through Mirkwood. | Dalam satu ronde, pratinjau cocok dengan hasil untuk semua contoh yang sudah diketahui. Membuka dan menutup pratinjau tidak mengubah dek, bekal, urutan acak, riwayat, atau simpanan. |
| 2. Pendamping setelah latihan | Di akhir latihan, tersedia pilihan **Lanjut dengan petunjuk** dan **Main mandiri**. Saat diminta, tampilkan satu saran legal, alasan, dan konsekuensinya. Perluas ke Anduin dan Dol Guldur. | Saran mengikuti keadaan meja setelah pemain memilih langkah berbeda. Bantuan dapat dimatikan kapan saja. Pengaturan Ringkas dan Rinci tetap menentukan kesempatan aksi. |
| 3. Kerja sama 2–4 pemain | Layar serah perangkat menunjukkan pemain berikutnya, tujuan pergantian, dan situasi publik. Perjelas kapan Sentinel atau Ranged bisa membantu serta siapa yang perlu menyetujui. | Uji dari sudut pandang pemberi dan penerima bantuan. Menolak bantuan meneruskan giliran dengan benar. Kartu tangan, pilihan privat, dan petunjuk pribadi tetap tertutup saat berpindah pemain atau memuat ulang. |
| 4. Penjelasan dan pemulihan sesi | Tambahkan ringkasan perubahan per ronde ke riwayat yang sudah ada. Saat melanjutkan simpanan, tampilkan fase, keputusan yang tertunda, dan penanda aturan lama bila berlaku. | Pemain bisa menemukan asal luka, perubahan ancaman, dan kemajuan misi tanpa memutar ulang seluruh ronde. Memuat simpanan berhenti pada keputusan yang sama tanpa menjalankan efek dua kali. |
| 5. Uji penerimaan dan rilis | Pastikan panel bantuan nyaman di layar kecil, panduan diperbarui, dan game tetap bisa dimainkan offline. | Semua pemeriksaan wajib di bawah lulus. Terbitkan HTML v1.2, panduan singkat, catatan rilis, serta daftar batasan yang tersisa. |

## Contoh pengalaman bermain

**Saat memilih pembela** · Forest Spider menyerang dengan kekuatan 3. Saat pemain menyorot Aragorn, panel menampilkan angka berikut.

> **Aragorn · Perkiraan 1 luka**<br>
> 3 serangan − 2 pertahanan. Nyawa 5 → 4.<br>
> Kartu bayangan masih tertutup dan bisa mengubah hasil.<br>
> Setelah membela, Aragorn lelah.

Jika bayangan menaikkan serangan 1 dan tidak ada efek lain, riwayat menunjukkan mengapa hasil akhirnya 2 luka. Angka yang belum pasti selalu ditandai sebagai perkiraan.

**Saat membantu rekan** · P3 memilih belum menunjuk pembela sendiri. Jika ada Sentinel yang sah, layar meminta perangkat diserahkan kepada pemiliknya. Setelah membuka gilirannya, pemilik dapat memilih pembela atau melewati kesempatan tersebut. Saat P3 menyerang balik, P2 bisa melihat bagaimana Legolas dengan Ranged menambah 3 serangan ke 2 milik Gimli. Melawan 1 pertahanan, hasilnya 4 luka sebelum efek lain.

**Saat memilih kartu** · Jika memainkan kartu akan menghabiskan bekal terakhir Aragorn yang bisa dipakai untuk menyiapkannya setelah ikut misi, jelaskan konsekuensinya sebelum pembayaran. Tetap izinkan pilihan yang sah.

## Fokus belajar tiap skenario

| Skenario | Pertanyaan yang perlu dijawab antarmuka |
|---|---|
| Passage Through Mirkwood | Jika semua hero ikut misi, siapa yang masih siap membela? Berapa kemajuan yang masuk ke lokasi aktif lebih dahulu? |
| Journey Along the Anduin | Seberapa dekat ancaman tiap pemain dengan ambang Hill Troll? Siapa yang punya pilihan pertahanan saat ini? |
| Escape from Dol Guldur | Objektif mana yang masih dijaga? Siapa yang bisa membawanya, berapa biaya dan akibatnya, serta syarat tahap mana yang belum terpenuhi? |

## Batas pengembangan

- **Aturan tetap satu sumber.** Ambil pilihan sah dan angka dari mesin permainan. Gunakan informasi yang boleh dilihat pemain. Jangan mengintip dek, bayangan tertutup, atau tangan rekan untuk menyusun saran.
- **Bantuan bersifat opsional.** Gunakan panel kecil yang dapat dilipat. Sentuhan, tetikus, dan keyboard harus bisa mengakses fungsi yang sama. Hindari dialog konfirmasi tambahan pada setiap langkah.
- **Simpanan tetap kompatibel.** Membuka petunjuk tidak boleh menambah nomor pilihan. Pertahankan versi aturan per bab dan tandai sesi lama. Jika urutan pilihan harus berubah, uji pemuatan dari versi sebelumnya sebelum menggabungkan perubahan.
- **Temuan audit tetap terlacak.** Pertahankan pengujian [audit v1.1](AUDIT-1.1.md). Tinjau urutan efek serentak yang masih otomatis, terutama yang bisa mengubah hasil. Catat kasus yang belum ditangani. Pertahankan penafsiran sementara Mendor dan Pursued by Shadow sampai ada rujukan yang lebih kuat.

## Kapan v1.2 siap dirilis?

- [x] Uji 48 kombinasi permainan mandiri dari 1–4 pemain, tiga skenario, Mudah/Standar, serta Ringkas/Rinci. Uji kampanye tiga bab untuk setiap jumlah pemain.
- [x] Jalankan urutan keputusan yang sama dengan bantuan aktif dan nonaktif. Posisi kartu, hasil, bekal, luka, ancaman, serta urutan acak harus sama.
- [x] Muat simpanan v0.9, v1.0, v1.1, dan v1.2 di tengah keputusan, saat serah perangkat, serta di antara bab. Uji kembali ekspor dan impor jurnal solo.
- [x] Uji ponsel potret, tablet, serta laptop lanskap. Pastikan tombol utama, angka kartu, dan sasaran tetap terjangkau dengan panel terbuka, termasuk saat animasi dan suara dimatikan.
- [ ] Ajak lima pemula menyelesaikan latihan lalu ronde kedua Mirkwood dengan bantuan dalam game. Target minimal empat orang selesai tanpa arahan pendamping dan bisa menjelaskan satu perubahan angka. Dalam uji kelompok, coba satu bantuan Sentinel dan satu Ranged.
- [ ] Tidak ada masalah terbuka yang membuat permainan macet, mengubah hasil menang/kalah, merusak simpanan, atau memperlihatkan kartu privat kepada pemain lain.

[Catatan rilis RC1](CATATAN-RILIS-1.2.md) memuat hasil pemeriksaan otomatis dan batasannya. Pengujian layar memakai ukuran simulasi Chrome. Periksa kembali masalah yang menghambat rilis setelah sesi pemain.

## Setelah fitur inti stabil

**Usulan terpisah** untuk versi berikutnya mencakup ekspor dan impor simpanan kooperatif lintas perangkat. Saat ini memindahkan HTML saja tidak memindahkan progres. Rancang cara memuat salinan tanpa menimpa sesi asal dan jelaskan bahwa berkas dapat memuat data privat pemain.

Permainan daring, ekspansi kartu, dan lawan atau rekan otomatis sebaiknya mendapat perencanaan terpisah. Manfaatkan uji pemula untuk menentukan prioritas sesudah v1.2.

**Langkah berikutnya** · Jalankan uji pemula dan tinjau temuan sebelum menandai rilis final. [Persiapan dua skenario dan empat dek](KAJIAN-EKSPANSI.md) sudah tersedia terpisah dari game inti.
