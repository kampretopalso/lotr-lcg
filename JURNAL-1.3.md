# Jurnal kampanye dan urutan efek · v1.3 uji

## Memindahkan kampanye

1. Buka **Simpan / Muat** dari menu utama atau menu permainan. Cari kampanye berdasarkan judul skenario, jumlah pemain, bab, ronde dan waktu.
2. Pilih **Ekspor** pada kampanye yang ingin disalin. Simpan berkas JSON di tempat yang mudah ditemukan. Satu berkas memuat satu kampanye. Simpan perubahan dek kooperatif ke kursi pemain sebelum mengekspor.
3. Di perangkat tujuan, buka [game versi uji](dist/LOTR-Dark-of-Mirkwood.html) lalu pilih **Simpan / Muat → Impor jurnal**. Pilih berkas tadi. Periksa jumlah pemain, kesulitan, skenario dan kemajuan pada pratinjau.
4. Pilih **Simpan salinan**. Tekan **Muat** pada baris bertanda **Salinan**. Saat dimainkan, progres berikutnya disimpan terpisah. Salinan cadangan dan sesi asal tetap ada. Pemain kooperatif membuka tangan setelah menerima perangkat.

**Bila pemulihan gagal**, simpan berkas asli. Pastikan format JSON, ukuran hingga 500 KB, versi game mendukung jurnal itu dan browser mengizinkan penyimpanan. Bila berkas rusak, pilih cadangan lain. Membatalkan pratinjau tidak menyimpan apa pun.

### Yang ikut berpindah

- Kampanye inti lama, mini-kampanye The Dark of Mirkwood dan Mirkwood Paths, untuk solo atau 2–4 pemain.
- Formasi, susunan dek setiap pemain, pilihan pemain pertama, kesulitan, hasil bab sebelumnya, pahlawan gugur, penalti, bantuan dan beban. Riwayat pilihan beserta kocokan mengembalikan ronde, tangan dan keputusan berjalan. Persiapan antarbab serta jurnal tamat dapat dimuat kembali.
- Solo mendukung impor lama `lotr-campaign-06`. Pemulihan solo memutar ulang riwayat bab yang tersimpan. Kooperatif memeriksa catatan bab sebelumnya dan memutar ulang pilihan bab saat ini. Versi lama kooperatif hanya menyimpan ringkasan bab terdahulu.
- Berkas baru memakai `lotr-journal-13`. Pemeriksaan integritas mendeteksi kerusakan yang tidak disengaja. Berkas tidak dienkripsi. Siapa pun yang memegangnya dapat memulihkan susunan dek dan tangan pemain.
- Latihan, skenario mandiri, pengaturan audio dan grafis, serta koleksi dek pribadi di luar sesi tetap lokal.

## Audit urutan efek

Dasar pemeriksaan adalah **Rules Reference** yang dilampirkan, khususnya *Cancel*, *Forced*, *Priority of Simultaneous Resolution*, *Response*, *Timing of Ability Resolution*, *Triggering Condition*, *First Player* dan langkah 6.11 serta 7.3–7.4. Teks Inggris pada data kartu inti dan The Dark of Mirkwood menjadi acuan pemicu masing-masing kartu.

Untuk pemicu yang sama, periksa efek berkelanjutan terlebih dahulu, lalu efek wajib, kemudian respons sukarela. Dalam satu kategori, efek *when* mendahului *after*. Pembatalan memiliki kesempatan tepat ketika efek yang dibatalkan hendak dimulai. Pemain pertama mengurutkan efek wajib yang bersamaan. Setiap efek diselesaikan sebelum masuk ke efek berikutnya. Respons dimulai dari pemain pertama, lalu berputar sampai semua pemain melewati kesempatan secara berturut-turut. Game melewati pemain yang tidak mempunyai pilihan legal.

| Kejadian | Hasil audit dan perilaku versi uji |
|---|---|
| Théodred, Aragorn, Lórien Guide dan Northern Tracker ikut misi | Pemilik memilih responsnya. Bila bekal Aragorn semula nol, pemberian Théodred bisa membuka kesempatan menyiapkannya. |
| Gondorian Spearman dan Swift Strike | Pemilik dapat mengurutkan respons. Jika musuh sudah gugur, pembayaran dan efek bayangan berikutnya dihentikan. |
| Valor saat deklarasi penyerang | Kesempatan mengikuti urutan pemain. Jika luka Valor mengalahkan musuh, kerusakan tempur dan hadiah Legolas tidak dipicu. |
| Legolas dan Blade of Gondolin | Pemain yang memiliki beberapa respons dapat memilih urutan. Pemain yang lewat mendapat kesempatan lagi setelah pemain lain merespons. |
| Scarred, Horn of Gondor, Brok Ironfist dan Valiant Sacrifice | Efek wajib akibat kehancuran diselesaikan lebih dahulu. Pemain yang masih aktif menerima kesempatan respons sesuai syarat masing-masing. |
| A Fork in the Road dan Mendor | Cabang acak dan pencarian laba-laba yang diwajibkan pada jalur terkait selesai sebelum respons Mendor. |
| Goblin Sniper dan Watchful Eyes | Pemain pertama mengurutkan efek akhir pertempuran. Pemicu yang sudah aktif dicatat sekali. Watchful Eyes yang baru terpasang dalam proses ini menunggu akhir pertempuran berikutnya. |
| Dungeon Torch dan Shadow Key | Pemain pertama dapat menentukan urutan kenaikan ancaman dan luka. Bila ancaman mencapai 50, pemain tereliminasi dan karakter yang telah pergi tidak lagi menerima luka. |
| Beorn dan Sneak Attack | Pemain pertama memilih efek akhir fase yang berlaku lebih dahulu. Beorn yang sudah meninggalkan meja tidak dipindah dua kali. |
| Pemulihan | Kenaikan ancaman untuk semua pemain dicatat sebelum eliminasi. Pemindahan penanda pemain pertama mengikuti langkah pemulihan. |

**Kompatibilitas.** Sesi tersimpan memakai urutan pilihan versi asal sampai bab itu berakhir atau diulang. Skenario baru memakai skema rekaman 14. Skema 13 dari pratinjau sebelumnya tetap dapat dimuat. Format berkas ekspor tetap `lotr-journal-13`. Ini menjaga nomor pilihan pada rekaman lama. Latihan tetap mengikuti naskahnya.

### Luka serentak

Saat satu efek mengenai banyak sasaran, game menetapkan sasaran yang sah sekali, menaruh luka pada semuanya, lalu mengeluarkan seluruh kartu yang gugur. Pemeriksaan eliminasi, efek wajib, kemajuan misi dan kesempatan respons memperhitungkan hasil satu kelompok luka tersebut. Contohnya, jika dua sekutu gugur, Horn of Gondor yang masih di meja bisa merespons dua kali. Jika pemakainya juga gugur, Horn ikut terlepas.

- The Necromancer’s Reach mengenai karakter yang lelah. Evil Storm memeriksa ambang ancaman 35 untuk tiap pemain.
- Bayangan Hummerhorns mengenai karakter milik pemain yang diserang. Saat rekan membela dengan Sentinel, karakter milik rekan tidak ikut terkena efek itu.
- Longbeard Orc Slayer dan Rain of Arrows menyelesaikan luka untuk semua musuh yang memenuhi syarat sebelum pemeriksaan kemenangan.
- Pada **Urutan buangan**, pemilik tumpukan memilih kartu teratas, lalu kartu berikutnya. Pemain pertama mengatur buangan pertemuan. **Pertahankan urutan** menerima sisa urutan yang ditampilkan. Pilihan dilewati bila semua salinan identik.

Acuan dalam Rules Reference meliputi *Damage*, *Destroy*, *Hit Points*, *Discard Pile and Victory Display*, *Defending Player* dan *Triggering Condition*.

### Bayangan berantai

- Bila ada beberapa bayangan, pemain pertama memilih **Bayangan 1**, **Bayangan 2** dan seterusnya tanpa melihat isi kartu. Selesaikan satu per satu. Massing at Night menambah satu bayangan per pemain yang masih aktif selama persediaan ada. Saat dek habis, buangan tidak dikocok ulang untuk membagikan bayangan.
- Jika pembela terakhir gugur, bayangan berikutnya memakai syarat tanpa pembela. Satu pahlawan pemain yang diserang menanggung seluruh luka tempur. Hasty Stroke membatalkan satu efek. Bayangan kosong atau dibatalkan tidak memicu pembuangan karakter oleh Nazgûl.
- Wolf Rider menyela serangan semula dan menerima bayangannya sendiri. Setelah serangan sisipan selesai, bonus penyerang semula tetap berlaku. Hanya Rider yang selamat yang kembali ke atas dek setelah pertempuran.
- Goblin Runners memberi serangan baru dengan bayangan baru. Buang dulu semua bayangan serangan lama. Efek yang sudah dijadwalkan tetap berlaku bila musuh kembali ke area ancaman dan masih dalam permainan. Setiap salinan Goblin Runners atau Collapsed Mine dihitung tersendiri.
- Uji [empat pemain Standar](UJI-BAB-V.md) memperlihatkan interaksi Goblin Chieftain dan Goblin Runners dalam permainan utuh. Uji dua salinan efek dalam satu serangan memakai kondisi meja khusus.

Acuan utamanya adalah Rules Reference bagian *Delayed Effects*, 6.2, 6.4.2–6.4.4 dan 6.11 serta [FAQ FFG bagian 1.42](https://images-cdn.fantasyflightgames.com/ffg_content/lotr-lcg/support/LotR-FAQ-Printer-Friendly.pdf#page=6). Langkah 6.4.2 menjelaskan pembukaan satu kartu. Untuk urutan beberapa bayangan dan interupsi Wolf Rider, game mengikuti [klarifikasi perancang yang dihimpun A Long-extended Party](https://alongextendedparty.com/semi-official-errata-faq-1-10/). Himpunan ini merupakan sumber sekunder.

**Batas audit.** Kasus terkontrol dan enam kemenangan bab V menguji interaksi di atas. Kombinasi kartu lain serta pengalaman bermain langsung di perangkat fisik masih perlu umpan balik pemain.

## Verifikasi

Paket akhir lulus 24 perintah pembuatan dan pengujian. Enam tim menuntaskan bab V dengan semua pemain masih aktif. Pemeriksaan mencakup pemulihan tepat ketika game meminta urutan bayangan dan buangan, 29.555 saran langkah pada 80 kombinasi skenario dan pengaturan, serta pemeriksaan 138 ilustrasi dan 32 berkas audio.

Di Chrome, jurnal solo hingga empat pemain berhasil diekspor dan dimuat di profil kosong. Tiga tim Standar menyelesaikan lima bab di ukuran layar simulasi 390 × 844, 1024 × 768 dan 1366 × 768. Layar kemenangan dan jurnal akhir tidak melampaui lebar tampilan.

Jalankan `node build.cjs`, `node test-journal.cjs`, `node test-damage.cjs`, `node test-mini.cjs`, dan `node test-mirkwood.cjs`. Kasus terkontrol memeriksa urutan, pembatalan impor, cadangan rusak, penolakan saat ruang penyimpanan habis dan pemisahan salinan. [Uji permainan utuh](UJI-BAB-V.md) memeriksa kemenangan, persiapan antarbab, empat tahap terakhir dan jurnal tamat. Pemeriksaan kompatibilitas melalui `test-release.cjs` mencakup 431 pemulihan dari v0.9, v1.0, v1.1 dan v1.2.
