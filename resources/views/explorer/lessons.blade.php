@php
    [$kind, $prompt] = match ($number) {
        2 => ['concepts', 'Pilih istilah untuk membandingkan cara kerja dan batas penggunaannya.'],
        3 => ['timeline', 'Pilih tahun untuk menelusuri lima peristiwa dalam sejarah AI. Contoh wisata di bawah setiap peristiwa merupakan ilustrasi penerapan.'],
        4 => ['paradigms', 'Bandingkan tiga pendekatan untuk memilih atraksi, lalu klasifikasikan contoh di bawahnya.'],
        5 => ['system', 'Ikuti arus informasi dari calon pengunjung hingga pengelola. Pilih satu tahap untuk melihat peran pelaku dan data yang dibutuhkan.'],
        7 => ['fields', 'Pilih kelompok masalah untuk menelusuri hubungannya dengan metode dan 14 bab lanjutan. Tautan membuka praktikum tiap bab.'],
        9 => ['risks', 'Tinjau manfaat, risiko, dan cara mengurangi dampak setiap penerapan AI.'],
    };
@endphp
<p>{{ $prompt }}</p>
<x-explorer-options :kind="$kind" :items="$lessons[$kind]" :apps="$apps" />
@if ($number === 4)
    <details>
        <summary>Klasifikasi berdasarkan kemampuan dan keluaran</summary>
        <p>Sistem khusus (<i>narrow AI</i>) dirancang untuk tugas terbatas, misalnya mengelompokkan foto destinasi. Kecerdasan umum (<i>artificial general intelligence</i>) merujuk pada gagasan kemampuan lintas tugas yang luas. Keberhasilan pada satu tugas tidak membuktikan kemampuan umum.</p>
        <p>Dari sisi keluaran, beda tugas berarti beda cara menilai hasil. Klasifikasi memberi label, regresi memperkirakan nilai numerik, dan pemeringkatan menyusun urutan pilihan. Model yang menghasilkan teks memerlukan pemeriksaan fakta dan relevansi.</p>
    </details>
    <h3>Latihan klasifikasi</h3>
    <p>Tentukan pendekatan yang digunakan dalam setiap skenario.</p>
    @foreach (['Model memperkirakan jumlah tiket dari riwayat kunjungan.' => 1, 'Aturan jika–maka menolak reservasi saat kuota habis.' => 0, 'Sistem memeriksa jam buka lalu memprediksi minat dengan model terlatih.' => 2] as $scenario => $answer)
        <label class="classify">{{ $scenario }}
            <select data-correct="{{ $answer }}">
                <option value="">Pilih paradigma</option>
                @foreach ($lessons['paradigms'] as $paradigm)
                    <option value="{{ $loop->index }}">{{ $paradigm['label'] }}</option>
                @endforeach
            </select>
            <output aria-live="polite"></output>
        </label>
    @endforeach
@elseif ($number === 5)
    <div class="example"><b>Siklus informasi</b><p>Umpan balik → pembaruan katalog → pilihan baru wisatawan. Ulasan yang masuk secara sukarela belum tentu mewakili semua pengunjung.</p></div>
@elseif ($number === 9)
    <h3>Uji kesiapan rekomendasi</h3>
    <p>Centang hal yang telah diperiksa dalam suatu skenario. Daftar ini membantu diskusi dan tidak menggantikan audit.</p>
    <div id="safeguards">
        @foreach (['Hanya data yang diperlukan dikumpulkan.', 'Pilihan bagi usaha baru sudah ditinjau.', 'Kapasitas telah dikonfirmasi oleh pengelola.', 'Informasi memiliki sumber dan saluran koreksi.'] as $safeguard)
            <label><input type="checkbox"> {{ $safeguard }}</label>
        @endforeach
        <output aria-live="polite">4 pemeriksaan tersisa.</output>
    </div>
@endif
