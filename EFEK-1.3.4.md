# v1.3.4 · Statistik dan efek kartu

## Untuk pemain

Buka [permainan offline](dist/LOTR-Dark-of-Mirkwood.html). Pilih kartu yang sedang dimainkan. Jika angkanya berubah, bagian **Mengapa angkanya berubah?** menunjukkan nilai dasar, sumber perubahan dan hasilnya. Contohnya, Gimli dengan dua luka dan satu Dwarven Axe mendapat 2 serangan dari luka dan 2 dari kapak. Nilai serangannya menjadi 6.

Pratinjau memperhitungkan kondisi yang sudah diketahui saat keputusan dibuat. Misalnya, memilih pembela menghadapi Spiders of Mirkwood turut menambah jumlah karakter lelah yang dikuasai pemain yang diserang. Kartu bayangan tertutup tetap dirahasiakan sehingga hasil akhir masih dapat berubah.

### Koreksi yang memengaruhi permainan baru

| Kartu | Dampak |
|---|---|
| Secret Paths dan Radagast’s Cunning | Kontribusi ancaman untuk misi menjadi nol. Nilai ancaman kartu tetap ada, termasuk saat dipakai sebagai pertahanan Cracked Pillar. |
| Treacherous Fog | Lokasi yang baru masuk area ancaman pada fase yang sama juga mendapat tambahan ancaman. Driven by Shadow tetap terbatas pada kartu yang sudah berada di sana saat efeknya diselesaikan. |
| Goblin Chieftain | Sampai ada sedikitnya 8 kemajuan di tahap IV, ia tidak dapat menerima luka. Gandalf dan kemampuan yang hanya menimbulkan luka tidak menawarkan sasaran yang dilarang. Serangan biasa masih boleh dinyatakan. |
| Goblins are Upon You! | Larangan pembatalan berlaku pada efek Saat Dibuka. Hasty Stroke bisa membatalkan bayangannya kecuali ada larangan lain, misalnya The Eaves of Mirkwood yang sedang aktif. |
| Iron Shackles | Mengganti satu tarikan, termasuk tarikan beberapa kartu. Jika Enchanted Stream melarang penarikan, belenggu tetap terpasang. |
| Caught in a Web, Watchful Eyes dan objektif | Kartu yang menjadi perlengkapan memakai tipe yang sesuai selama terpasang. Saat lepas, tipe cetak dipulihkan. |

## Simpanan dan kampanye

Gunakan **Simpan / Muat → Ekspor** di berkas lama lalu **Impor jurnal → Simpan salinan** di versi ini. Skenario yang sudah berjalan memakai versi aturan yang tercatat di jurnal. Skenario baru atau percobaan ulang menggunakan penanda aturan 15. Latihan tetap memakai urutan panduan tersendiri. Jangan mengubah nomor pilihan dalam jurnal secara manual.

Lima rekaman uji perlu dibedakan dari [rekaman asli v1.3.3](tests/routes-v1.3.3.json). Pada bab II Standar empat pemain, lokasi yang masuk setelah Treacherous Fog membuat hasil misi menjadi 15 melawan 15. Gladden Fields masih aktif sehingga pilihan perjalanan tidak muncul. Di bab V, penyaringan sasaran Gandalf menggeser nomor pilihan. Pada jalur Standar tiga pemain, dua kesempatan aksi kosong dan satu respons Gondorian Spearman yang tidak dapat melukai musuh juga hilang. [Pengujian kampanye](test-mirkwood.cjs) tetap memuat rekaman lama dengan aturan 14 dan memainkan jalur baru sampai menang.

## Acuan dan batas pengujian

Acuan yang dipakai adalah *The Lord of the Rings LCG Rules Reference* serta teks kartu Inggris Revised Core Set dan The Dark of Mirkwood yang disediakan bersama proyek.

- **Modifiers, Lasting Effects, Constant Ability** — [perhitungan statistik](src/engine/statistics.ts) menghitung ulang nilai dari dasar dan efek aktif. Penjumlahan dan pengurangan mendahului perkalian. Penetapan nilai terakhir mengesampingkan pengubah lain. Pembulatan ke atas dan batas nol diterapkan pada hasil akhir.
- **Card Types, Ownership and Control, Cannot, Immune** — [aturan efek](src/engine/effects.ts) memisahkan pemilik dari pengendali, memindahkan kendali perlengkapan bersama karakter, dan membedakan larangan mutlak dari kekebalan terhadap sumber tertentu. Uji kekebalan memakai kondisi buatan untuk persiapan ekspansi.
- **Cancel, Replacement Effects, Forced, Response, Timing of Ability Resolution** — pembatalan menghentikan kesempatan membatalkan efek yang sama. Penggantian terakhir berlaku ketika kejadian diselesaikan. Pemain pertama mengurutkan efek wajib serentak. Kesempatan respons berpindah sampai semua pemain melewati kesempatan secara berurutan. Setiap kelompok mendahulukan pemicu *when* dari *after*.
- [Mesin permainan](engine.js) masih mengatur pemicu khusus masing-masing kartu dan jendela aksi. Pemindahan penanganan kartu per kelompok ke modul khusus dijadwalkan pada v1.3.5. Kartu berstatus Pratinjau belum diaktifkan.

### Cara memeriksa hasil

| Pengujian | Cakupan |
|---|---|
| `npm test` | Pemeriksaan TypeScript, pembuatan HTML, [uji efek](tests/effects.cjs), aksi dan respons, luka serentak, bayangan berantai, kampanye, serta 431 pemulihan v0.9–v1.2. |
| `node tests/parity.cjs --verify-v13` | Acuan tujuh kemenangan bab I dan 1.067 keputusan. Uji dalam `npm test` memeriksa hasil versi baru dengan acuan yang sama. |
| `node tests/parity.cjs --verify-journals` | 28 perpindahan jurnal bab I dari empat versi v1.3 hingga v1.3.3. Memerlukan riwayat Git masing-masing versi. |
| Chrome offline | Impor jurnal v1.3.3 untuk 1–4 pemain. Bab V Standar dua pemain menang pada ronde 7 dengan 388 keputusan, tiga pemain pada ronde 8 dengan 583 keputusan, dan empat pemain pada ronde 8 dengan 788 keputusan. |

Pemeriksaan ini mencakup kasus aturan dan rekaman permainan yang tersedia. Kombinasi seluruh efek dari semua ekspansi belum diuji.
