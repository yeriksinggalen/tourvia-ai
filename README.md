# TOURVIA AI

**[Buka portal](https://yeriksinggalen.github.io/tourvia-ai/)** · [Coba AI Explorer](https://yeriksinggalen.github.io/tourvia-ai/applications/ai-explorer/) · [Langsung ke simulasi](https://yeriksinggalen.github.io/tourvia-ai/applications/ai-explorer/#1.6)

| Portal 15 aplikasi | AI Explorer · Bab 1 |
|:---:|:---:|
| [<img src="public/portal/qr-tourvia-ai.png" width="172" alt="Pindai untuk membuka portal">](https://yeriksinggalen.github.io/tourvia-ai/) | [<img src="public/portal/qr-ai-explorer.png" width="172" alt="Pindai untuk membuka AI Explorer">](https://yeriksinggalen.github.io/tourvia-ai/applications/ai-explorer/) |
| [SVG untuk cetak](public/portal/qr-tourvia-ai.svg) · [PNG](public/portal/qr-tourvia-ai.png) | [SVG untuk cetak](public/portal/qr-ai-explorer.svg) · [PNG](public/portal/qr-ai-explorer.png) |

Buka tautan atau pindai kode QR melalui kamera ponsel. Gunakan peramban dengan JavaScript aktif. Tidak perlu menginstal Laravel atau membuat akun GitHub.

Tourism Intelligence Platform mendampingi buku referensi *Kecerdasan Artifisial dalam Pariwisata* dengan subjudul *Konsep, Metode, dan Implementasi* karya Dr. Yerik Afrianto Singgalen, M.Si., M.Kom. Buku ini direncanakan terbit pada 2027.

Portal dapat digunakan tanpa akun untuk menelusuri 15 bab dan 164 subbab. Setiap aplikasi memuat tujuan, pertanyaan pengantar, peta materi, dan rencana fitur. AI Explorer menyediakan simulasi dan evaluasi Bab 1. Bab 2–15 menyediakan 154 latihan terarah dengan parameter dan hasil perhitungan di peramban. Lembah Puspa adalah studi kasus simulasi.

## Versi untuk pembaca

GitHub Pages menyajikan halaman yang dirender dari Blade. Pemeringkatan Bab 1 dan praktikum lanjutan berjalan di peramban dari data simulasi yang disertakan. Favorit, progres, dan riwayat disimpan di peramban masing-masing. Versi ini tidak menjalankan PHP, MySQL, atau layanan Python. Pengembangan berikutnya yang membutuhkan komputasi server memerlukan layanan tersendiri.

## Praktikum Bab 2–15

Buka [penilaian kesiapan](https://yeriksinggalen.github.io/tourvia-ai/applications/smart-destination/#2.6) atau [evaluasi prediksi](https://yeriksinggalen.github.io/tourvia-ai/applications/tourism-forecast/#10.8). Daftar subbab mengubah fokus latihan dan dapat memilih parameter yang relevan. Ubah nilai dan pilih **Jalankan analisis**. Unduh **Hasil JSON** untuk menyimpan parameter, keluaran dan konteks metode. Simpan juga berkas masukan asli dan revisi Git yang dipakai.

| Bab | Data dan metode | Batas penggunaan |
|---|---|---|
| 2 | Rubrik kesiapan dan aliran laporan IoT | Penilaian mandiri dengan bobot sama |
| 3 | CSV atau XLSX, profil, median, IQR, normalisasi dan integrasi katalog | Satu lembar nilai tanpa rumus, maksimal 1.000 baris dengan kolom id, atraksi, kunjungan. Versi asli dan bersih ada selama sesi. |
| 4–5 | Klasifikasi, pengelompokan, bandit, regresi dan jaringan padat | 72 bulan simulasi. Filter konvolusi, gerbang rekuren dan perhatian memakai bobot tetap. Bagian padat dilatih di peramban. |
| 6–7 | TF-IDF, ko-kemunculan, K-means, aturan warna dan komponen terhubung | Kamus terbatas dan klasifikasi warna. Tidak mengidentifikasi nama objek dari foto. |
| 8 | Penelusuran kutipan dan pengecekan angka | Mode ekstraktif bekerja tanpa LLM. Mode generatif opsional memerlukan Prompt API dengan model yang sudah tersedia. |
| 9–10 | Sentimen per aspek, uji klasifikasi dan peramalan satu langkah | Perhatikan label acuan dan periode pengujian. Rentang ramalan bersifat deskriptif. |
| 11–12 | Rekomendasi hibrida, penjadwalan dan peta SVG | Masukkan GeoJSON WGS84 bertipe Point dengan properti name, red dan nir. Gunakan berkas keluaran untuk analisis GIS terpisah. |
| 13–15 | Segmentasi kampanye, daya dukung, audit kesenjangan dan register risiko | Alat diskusi berdasarkan skenario sintetis. Draf promosi memakai templat. |

Kode setiap bab ada di `resources/js/labs/<slug>.js`. `resources/js/lab.js` menangani formulir dan ekspor. Jalankan `node --test tests/labs.test.js` untuk memeriksa metode di Node 22. Berkas yang diimpor tidak dikirim ke server. JSON dapat menyertakan data masukan, termasuk gambar yang sudah diperkecil. Gunakan contoh tanpa data pribadi.

## Menjalankan portal lokal

Lingkungan yang diuji menggunakan PHP 8.4.7 dengan PDO MySQL, Composer 2.8.9, Laravel 13.45.0, MariaDB 10.11.19 pada XAMPP, Node.js 22.22.3, dan npm 10.9.8. Pastikan perintah `composer` mengarah ke versi yang sesuai. Di Mac pengembangan, Composer Homebrew berada di `/opt/homebrew/bin/composer`.

Dari direktori proyek yang sudah dikonfigurasi, jalankan XAMPP MySQL, lalu jalankan server dengan perintah berikut.

```sh
php artisan serve --host=127.0.0.1 --port=8077 --no-interaction
```

Buka [portal](http://127.0.0.1:8077) atau [panduan penggunaan](http://127.0.0.1:8077/documentation). Data favorit, riwayat, dan tampilan tersimpan pada peramban untuk alamat dan port tersebut.

### Penyiapan pertama pada instalasi kosong

1. Jalankan `composer install` dan `npm ci` dari direktori yang berisi `artisan`. Periksa ekstensi PHP dengan `composer check-platform-reqs`.
2. Jika belum ada `.env`, salin `.env.example` menjadi `.env`. Jalankan `php artisan key:generate --no-interaction` hanya jika kunci belum tersedia.
3. Buat database kosong `tourvia_ai` dengan karakter `utf8mb4` pada XAMPP jika belum tersedia. Sesuaikan kredensial lokal di `.env`. Koneksi TCP menggunakan `127.0.0.1` pada port `3306`.
4. Periksa target koneksi sebelum menjalankan `php artisan migrate --no-interaction`. Lihat status dengan `php artisan migrate:status --no-interaction`. Migrasi bawaan menyiapkan tabel akun dan sesi, cache, serta antrean. Portal membaca daftar bab dari berkas lokal.
5. Jalankan `npm run build`. Vite mengambil Plus Jakarta Sans dari Bunny saat build pertama dan menyajikannya secara lokal. Jalankan ulang build setelah perubahan aset atau gunakan `npm run dev` saat mengembangkan antarmuka.

## Struktur dan verifikasi

```mermaid
flowchart LR
    Browser[Peramban] --> Routes[Laravel routes]
    Routes --> Controller[PortalController]
    Controller --> Chapters[resources/chapters.json]
    Controller --> Blade[Blade]
    Routes --> Explorer[ExplorerController]
    Explorer --> Ranker[AttractionRanker]
    Explorer --> Blade
    Routes --> Blade
    Blade --> Browser
    Vite[Vite dan Tailwind CSS] --> Browser
    Browser <--> Store[localStorage]
```

- `routes/web.php` memetakan beranda, direktori, praktikum modul, dan halaman informasi.
- `resources/chapters.json` menyimpan judul dan subbab dalam urutan naskah. Tujuan, kategori, pertanyaan, dan fitur merupakan materi pendamping. Kunci setiap entri menjadi slug URL dan identitas di peramban.
- `resources/views` memuat tata letak, komponen, dan templat bersama untuk praktikum. SVG aplikasi dipilih berdasarkan nomor bab di `icon.blade.php`.
- `resources/js/app.js` menangani pencarian, filter, riwayat, favorit, dan navigasi seluler. `resources/css/app.css` mengatur tampilan responsif.
- `public/portal` memuat logo dan ilustrasi. Ilustrasi adalah aset visual sintetis dan bukan dokumentasi lapangan.

```sh
php artisan route:list --except-vendor --no-interaction
vendor/bin/phpunit tests/Feature/PortalTest.php
vendor/bin/phpunit
vendor/bin/pint --dirty --format agent
```

Uji interaksi di peramban dengan mencari nomor subbab, memadukan kata kunci dan kategori, menyimpan favorit, memuat ulang, dan berpindah antarbab. Periksa urutan riwayat serta tampilan kisi dan daftar di layar desktop dan seluler.

## AI Explorer

[Aplikasi Bab 1](http://127.0.0.1:8077/applications/ai-explorer) memakai sepuluh subbab naskah dan materi latihan yang disusun terpisah. Progres tersimpan di peramban. Jawaban kuis serta riwayat dua perhitungan terakhir tidak dikirim ke penyimpanan permanen aplikasi.

### Reproduksi simulasi

Buka [subbab 1.6](http://127.0.0.1:8077/applications/ai-explorer#1.6) dan tekan **Hitung rekomendasi**. Dengan anggaran Rp50.000, durasi 90 menit, dan bobot 5, 2, 3, Teras Sawah Puspa mendapat 76 dari 100. Perhitungannya adalah 100 × (5 × 4 + 2 × 3 + 3 × 4) / 50. Ubah bobot menjadi 0, 5, 0 untuk melihat Sanggar Tenun di posisi pertama.

- `GET /applications/ai-explorer/rank?budget=50000&minutes=90&nature=5&culture=2&quiet=3` menghasilkan JSON. Gunakan header `Accept: application/json` untuk mendapatkan HTTP 422 pada masukan tidak valid.
- Parameter bilangan bulat mencakup anggaran 0–100000 rupiah, waktu 0–180 menit, dan tiga bobot 0–5 dengan jumlah positif. `app/Services/AttractionRanker.php` menyaring batas inklusif dan mengurutkan jumlah hasil kali, biaya, lalu ID. Skor menunjukkan kecocokan preferensi pada skala 0–100. Metode ini tidak melatih model.
- `resources/lembah-puspa.json` memuat enam kegiatan simulasi, kamus data, dan asumsi. JSON hasil menyertakan parameter, data, serta rincian perhitungan. CSV memuat baris yang lolos dan tersaring. Tombol cetak menggunakan dialog peramban.
- `resources/explorer-trends.json` menyimpan agregat dua kueri Europe PMC untuk 2016–2025. Pengambilan tanggal 13 Desember 2026 menggunakan REST API dengan batas 1.000 hasil per kueri. Jumlah pasangan sumber dan ID unik dicocokkan dengan hitCount sebelum pengelompokan pubYear. Untuk reproduksi, jalankan setiap URL yang tercantum di berkas dan bandingkan hasilnya dengan memperhatikan pembaruan indeks. Cakupan, potensi irisan, dan ketentuan penggunaan dicantumkan dalam berkas.
- `resources/explorer-lessons.json` dan `resources/explorer-quiz.json` memuat materi dan evaluasi formatif. Nilai latihan adalah persentase jawaban benar. Kunci jawaban berada di peramban, sehingga kuis tidak dirancang sebagai ujian tertutup.
- Jalankan `vendor/bin/phpunit tests/Feature/ExplorerTest.php` untuk menguji respons, batas masukan, peringkat, alasan pengecualian, dan unduhan.

## Ketersediaan

[Repositori publik](https://github.com/yeriksinggalen/tourvia-ai) menyimpan sumber Laravel di cabang `main` dan hasil ekspor untuk pembaca di `gh-pages`. Untuk menghasilkan ulang situs, hentikan Vite dev server, jalankan `npm run build` lalu `php artisan tourvia:export --no-interaction`. Periksa isi `storage/app/private/pages/tourvia-ai/` dan terbitkan hanya isi direktori tersebut ke akar cabang `gh-pages`. Perubahan pada `main` tidak otomatis mengubah situs.

Belum ada lisensi untuk kode dan materi asli TOURVIA AI. Komponen pihak ketiga tetap mengikuti ketentuan masing-masing, termasuk [Plus Jakarta Sans](public/portal/Plus-Jakarta-Sans-OFL.txt).

<details>
<summary>Pemberitahuan hak cipta untuk bagian bawaan Laravel</summary>

```text
The MIT License (MIT)

Copyright (c) Taylor Otwell

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.
```

</details>

<details>
<summary>Asal ilustrasi dan prompt ImageGen</summary>

Ilustrasi dibuat menggunakan ImageGen bawaan. Aset hasil konversi WebP berada di `public/portal/danau.webp`. Jaringan dan penanda destinasi digambar terpisah dalam `resources/views/components/landscape.blade.php`.

> Wide panoramic 2.4:1 editorial travel illustration for the RIGHT side of the hero banner of a sophisticated Indonesian tourism technology website. Image only, NO text. A gorgeous tranquil Indonesian lakeside Balinese landscape at golden morning, rich painterly digital gouache with fine natural detail and refined graphic shapes like a contemporary premium travel poster. The recognizable tall dark tiered thatch Meru roofs of Pura Ulun Danu Beratan temple on a little lush island with smaller shrines and orange flowers at 68% from left, prominent hero subject. Towering misty blue teal volcano silhouette in the center background, small golden sun and peachy clouds with a few birds, tropical green stepped rice terraces on rolling hills, luminous pale turquoise lake reflecting temple, a tiny traditional wooden boat in foreground, exquisitely detailed dark teal tropical leaves and coconut palms frame the far right. Clear layers of depth with teal, jade green, muted navy, apricot, warm bright orange, lots of ivory warm white open sky. High-key luminous natural lighting. Clean elegant composition, evocative atmospheric perspective. Far LEFT edge dissolves softly to pure warm white mist for seamless placement on white page, and upper sky fades to nearly white. Keep important elements away from edges and in central 75% of height. Scenery runs to bottom and right edge. No framing, no lettering, no logos, no graphics or overlays (technology overlay added separately).

</details>

<details>
<summary>Ilustrasi studi kasus AI Explorer</summary>

ImageGen bawaan menghasilkan ilustrasi untuk `public/portal/lembah-puspa.webp`. Penanda aktivitas merupakan kontrol HTML.

> Panoramic 2.4:1 landscape art only, no text, no lettering, no graphic symbols. A beautiful high oblique bird’s-eye illustrated travel map of fictional Lembah Puspa, a lush sunny Indonesian valley between teal mountains. Premium editorial digital gouache, crisp flat shapes with fine natural painterly detail, turquoise river curling in the foreground, dark jade tropical foliage framing the lower corners, orange flowers. Exactly three main points of interest equally spread left to right and vertically separated: LEFT THIRD at mid height is a tall white waterfall dropping into a blue-green pool among emerald jungle, MIDDLE near bottom are curving golden green rice terraces and tiny huts, RIGHT THIRD at mid height a cluster of Indonesian traditional timber craft village houses with orange terracotta roofs. A thin winding cream colored footpath connects the sites. Pale warm sky, layers of mountain mist in the far background. Sophisticated tourism textbook illustration, vibrant greens with crisp warm light, deep saturated shadows. Full bleed artwork, absolutely no labels, no pins or icons, no border, no UI.

</details>
