# Kajian awal · The Dark of Mirkwood dan empat starter deck

**Status** · [The Oath](THE-OATH.md) dan [The Caves of Nibin-Dûm](THE-CAVES.md) tersedia sebagai skenario mandiri di [versi uji](dist/LOTR-Dark-of-Mirkwood.html). [Mini-kampanye dua bab](MINI-KAMPANYE.md) tersedia dengan jurnal baru. [Mirkwood Paths](MIRKWOOD-PATHS.md) meneruskan jurnal inti hingga bab kelima. Empat dek starter masih dalam persiapan. Sumbernya lima buku aturan PDF dan lima pasang CSV serta Markdown yang diberikan pemain.

## Hasil pemeriksaan data

| Produk | Baris kartu | Salinan | Pahlawan bawaan | Pahlawan alternatif |
|---|---:|---:|---|---|
| MEC103 · Dwarves of Durin | 31 | 82 | Dáin Ironfoot, Ori, Bifur | Nori |
| MEC104 · Elves of Lórien | 31 | 82 | Celeborn, Galadriel, Haldir of Lórien | Elrond |
| MEC105 · Defenders of Gondor | 34 | 82 | Boromir, Prince Imrahil, Mablung | Beregond, Faramir |
| MEC106 · Riders of Rohan | 32 | 82 | Éomer, Hirgon, Lothíriel | Fastred |
| MEC102 · The Dark of Mirkwood | 51 | 80 | — | — |

Kelima CSV berisi total 179 baris produk dengan 408 salinan. Sebagian judul tercetak di beberapa produk, jadi jumlah baris tidak sama dengan jumlah efek baru. Semua judul CSV ditemukan di Markdown pasangannya. Daftar halaman 8 masing-masing buku starter memuat tiga pahlawan dan 50 kartu pemain. Jumlah serta judul 50 kartu per dek sudah dicocokkan dengan stok CSV. Setiap paket menyisakan 29 kartu di luar susunan awal, termasuk pahlawan alternatif.

## Hubungan dengan pratinjau pertempuran

| Paket | Pemicu yang perlu disimpan | Contoh pengujian saat diintegrasikan |
|---|---|---|
| Dwarves | Status siap Dáin dan kartu yang dibuang dari atas dek | Saat Dáin ikut menyerang dan menjadi lelah, hitung ulang bonus Dwarf. Bedakan kartu yang dibuang dari dek dengan kartu yang dibuang dari tangan. |
| Elves | Saat sekutu Silvan masuk, kembali ke tangan, lalu masuk lagi. Catat musuh yang dihadapi pemain sepanjang ronde | Galadriel tidak boleh ditawarkan untuk bertahan atau menyerang. Uji serangan khusus Haldir terpisah dari bantuan Ranged biasa. |
| Gondor | Sisa bekal Boromir dan perubahan ancaman | Saat bekal terakhir Boromir dipakai, hapus bonus serang bagi sekutu Gondor. Jangan menerapkan bonus pada semua pahlawan. |
| Rohan | Karakter meninggalkan permainan, durasi bonus, batas sekali per ronde | Éomer hanya memperoleh bonus respons sekali per ronde. Uji The Red Arrow dengan ancaman 39 dan 40. Valour memerlukan minimal 40 ancaman, terpisah dari kartu kampanye Valor. |
| The Dark of Mirkwood | Jumlah karakter lelah, siapa menghadapi Goblin, dan larangan menerima luka | Spiders of Mirkwood bisa menguat ketika pembela menjadi lelah. Goblin Troop memperkuat Goblin lain yang menghadapi pemain yang sama. Goblin Chieftain tidak bisa dilukai selama larangannya masih aktif. |

**Implikasi teknis** · Untuk kartu baru, perhitungan perlu melihat keadaan sesudah deklarasi, termasuk perubahan status lelah. Pisahkan angka yang pasti dari respons opsional. Gunakan aturan yang sama untuk panel perkiraan dan hasil akhir. Jangan menjalankan efek yang mengubah dek atau membuka informasi rahasia untuk menghitung pratinjau.

## The Dark of Mirkwood

Buku aturan halaman 3, 5, dan 7 mendukung dua skenario mandiri, mini-kampanye dua bab dengan jurnal kosong, serta kelanjutan Mirkwood Paths memakai jurnal tiga bab inti.

1. **The Oath** memiliki tiga tahap. Gunakan set The Oath bersama The Goblins. Saat bermain kampanye, setiap pemain memilih Adaptation untuk salah satu pahlawannya. Masukkan Stalking Goblin sesuai instruksi kampanye. Tambahkan satu token pada akhir setiap ronde. Saat penyelesaian dengan sedikitnya enam token, tambahkan Guilty Conscience ke kumpulan kampanye.
2. **The Caves of Nibin-dûm** memiliki empat tahap. Gunakan set skenario bersama The Goblins. Periksa ambang pertemuan nol dan tambahan empat poin misi per musuh pada Surprise Attack. The Chasm menunggu Cracked Pillar selesai dijelajahi. Di Oathkeepers, cek kapan perlindungan Goblin Chieftain hilang. Dalam kampanye, berikan No Time to Waste! setelah pemain selesai menentukan tangan awal. Periksa ancaman tertinggi tim saat akhir permainan. Jika kurang dari 40, tawarkan Ranger Sense sesuai teks resolusi.

**Simpanan** · Pertahankan akhir kampanye tiga bab yang sudah tersedia. Tawarkan kelanjutan dari salinan jurnal selesai agar catatan lama tetap utuh. Tentukan kapan hadiah untuk kampanye berikutnya diklaim dan uji agar pemain tidak memakai hadiah yang sama dua kali.

## Inventaris siap diuji

[Inventaris JSON](expansions/inventory.json) memakai identitas produk dan nomor cetak, misalnya MEC105-010 untuk Faramir sekutu dan MEC105-028 untuk pahlawan. Keduanya unik dan perlu diperiksa berdasarkan judul saat masuk meja. Pertahankan nomor kartu lama saat membaca simpanan. Jangan menyamakan efek hanya karena dua kartu memiliki judul yang sama.

Untuk memperbarui inventaris dari lima CSV asli, pakai Python 3.10+ lalu uji hasilnya dari folder proyek.

```sh
python expansions/prepare.py "folder-berisi-lima-CSV"
node test-expansions.cjs
```

- **quantity** menunjukkan stok cetakan. **starter** menghitung salinan susunan awal termasuk tiga pahlawan. Selisihnya tersedia untuk menyusun dek.
- **pool** memisahkan kartu misi, pertemuan, dan kampanye. Hitungan pertemuan berikut mencakup The Goblins sebelum instruksi persiapan memindahkan kartu. The Oath memiliki 33 salinan Standar dan 25 Mudah. The Caves of Nibin-Dûm memiliki 36 Standar dan 28 Mudah. Angka nol pada kolom Mudah mengeluarkan kartu. Kolom kosong mempertahankan stok Standar.
- **campaign** memisahkan 17 salinan nomor 41–51. Hanya instruksi kampanye yang dapat memasukkannya. **review** menandai delapan baris dengan catatan sumber untuk diperiksa sebelum implementasi.
- Inventaris berisi metadata. Teks lengkap tetap mengacu pada berkas sumber pemain. Proses pembuatan HTML memuat data terjemahan The Oath dari berkas terpisah di expansions/oath.json.

## Urutan integrasi yang disarankan

1. Gunakan identitas cetakan untuk menghubungkan teks, terjemahan, ilustrasi dan efek. Uji benturan judul dengan kartu inti, termasuk Glóin.
2. Tinjau delapan catatan koreksi di kolom notes sebelum menerjemahkan efek. Contohnya mencakup Dáin, Ered Luin Miner, Healing Herbs, Nori, Dwarf Pipe, Silvan Refugee, Helm of Secrecy, dan The Oath. Beberapa koreksi sudah tercermin dalam data. Periksa ejaan Great Spider pada teks pemicunya.
3. Jalankan `node test-mirkwood.cjs` untuk memeriksa perpindahan dari bab 3 ke 4 lewat salinan jurnal inti. Uji solo, empat pemain, Mudah, Standar, dan muat ulang di tengah setiap pemicu baru.
4. Uji Dwarves sebagai dek pertama untuk memeriksa pengaruh status siap terhadap perkiraan. Lanjutkan Gondor, Elves, dan Rohan. Uji tiap dek melawan skenario inti sebelum menggabungkan paket.

Kajian ini memeriksa inventaris, susunan dek, dan interaksi utama. Validasi seluruh teks kartu dan kombinasi efek tetap menjadi pekerjaan saat integrasi.
