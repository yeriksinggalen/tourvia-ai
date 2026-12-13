@extends('layout')
@section('title', $title)
@section('body')
    <x-breadcrumb>{{ $title }}</x-breadcrumb>
    <div class="wrap detail">
        <article class="panel information">
            <div class="chapter">TOURVIA AI</div>
            <h1>{{ $title }}</h1>
            @if (request()->routeIs('documentation'))
                <p>Portal dapat digunakan tanpa akun. AI Explorer menyediakan materi interaktif, simulasi, dan evaluasi Bab 1. Bab 2–15 masih berupa pengantar.</p>
                <h2>Temukan materi</h2>
                <p>Ketik nama aplikasi, nomor bab, atau topik seperti “Bab 12”, “6.7”, atau “ulasan wisatawan”. Pilih kategori untuk mempersempit hasil. Gunakan tombol kisi dan daftar untuk mengubah tampilan.</p>
                <h2>Simpan dan buka kembali</h2>
                <p>Tekan ikon penanda pada kartu untuk menyimpan aplikasi. Pilih <b>Favorit</b> untuk melihat koleksi atau <b>Terakhir Dibuka</b> untuk mengurutkan riwayat dari yang terbaru. Tekan lagi tombol yang aktif untuk kembali ke semua aplikasi.</p>
                <p>Favorit, riwayat, dan pilihan tampilan tersimpan di peramban ini. Membuka portal di perangkat lain tidak memindahkan koleksi Anda.</p>
                <h2>Gunakan AI Explorer</h2>
                <p>Pilih subbab dari daftar. Tekan <b>Tandai selesai</b> setelah belajar. Penanda disimpan di peramban ini. Evaluasi menandai subbab terakhir selesai saat jawaban dinilai. Jawaban latihan hanya berlaku selama halaman terbuka.</p>
                <p>Di bagian simulasi, atur anggaran, waktu, dan bobot minat. Tekan <b>Hitung rekomendasi</b>, lalu buka setiap hasil untuk melihat rumus. Gunakan JSON untuk menyimpan parameter lengkap atau CSV untuk membandingkan kegiatan.</p>
                <a class="text-link" href="{{ route('applications.explorer.index') }}">Mulai AI Explorer @include('icon', ['icon' => 'arrow'])</a>
                <h2>Pelajari satu bab</h2>
                <p>Buka kartu, perhatikan tujuan pembelajaran, lalu coba jawab pertanyaan pengantar sambil membaca subbab di buku. Gunakan tautan di bawah materi untuk berpindah bab.</p>
            @elseif (request()->routeIs('datasets'))
                <p><b>Data simulasi (synthetic dataset).</b> Lembah Puspa adalah destinasi fiktif yang dirancang sebagai studi kasus bersama untuk 15 aplikasi.</p>
                <h2>Rencana dataset</h2>
                <p>Profil destinasi, atraksi, fasilitas, dan aksesibilitas akan menjadi dasar untuk menghubungkan catatan kunjungan, tiket, preferensi, dan ulasan wisatawan.</p>
                <p>Data spasial, cuaca, lingkungan, pemasaran, dan daya dukung direncanakan untuk analisis lanjutan. Setiap dataset akan dilengkapi kamus data dan keterangan versi.</p>
                <h2>Ketersediaan</h2>
                <p>Dataset versi 1.0 berisi enam kegiatan dengan biaya, durasi, serta nilai alam, budaya, dan ketenangan. Berkas menyertakan definisi kolom dan skala atribut. Data simulasi tidak dapat digunakan sebagai bukti empiris tentang destinasi nyata.</p>
                <div class="actions flex-wrap">
                    <a class="btn" download="lembah-puspa.json" href="{{ route('applications.explorer.dataset') }}">Unduh dataset JSON</a>
                    <a class="btn primary" href="{{ route('applications.explorer.index') }}#1.6">Buka simulasi</a>
                </div>
            @elseif (request()->routeIs('research'))
                <p>TOURVIA AI mendampingi pembelajaran metode kecerdasan artifisial dalam pariwisata. Bab 1 menyajikan grafik jumlah rekaman Europe PMC serta contoh pemeringkatan kegiatan dengan data simulasi. Belum ada eksperimen atau hasil evaluasi model yang dipublikasikan di sini.</p>
                <a class="text-link" href="{{ route('applications.explorer.index') }}#1.8">Lihat tren dan kueri sumber @include('icon', ['icon' => 'arrow'])</a>
                <h2>Rencana dokumentasi metode</h2>
                <p>Setiap praktikum akan menjelaskan asal dan versi data, prapemrosesan, algoritma, parameter, prosedur evaluasi, serta batas interpretasi hasil.</p>
                <h2 id="availability">Data and Software Availability</h2>
                <p>Kode sumber tersedia di GitHub. Dataset simulasi Bab 1 dan agregat Europe PMC dapat diunduh dari aplikasi. Ketentuan lisensi proyek belum ditetapkan.</p>
                <a class="text-link" href="{{ route('datasets') }}">Lihat dataset @include('icon', ['icon' => 'arrow'])</a>
            @else
                <p>Tourism Intelligence Platform adalah pendamping buku referensi <i>Kecerdasan Artifisial dalam Pariwisata</i> dengan subjudul <i>Konsep, Metode, dan Implementasi</i>.</p>
                <h2>Tentang buku</h2>
                <p>Dr. Yerik Afrianto Singgalen, M.Si., M.Kom. menyusun buku ini untuk rencana penerbitan tahun 2027.</p>
                <h2>Ruang lingkup</h2>
                <p>Direktori menghubungkan 15 aplikasi dengan 15 bab dan 164 subbab. Pembaca dapat menelusuri konsep dasar, metode komputasi, penerapan dalam pengelolaan destinasi, hingga etika dan tata kelola AI.</p>
                <a class="text-link" href="{{ route('documentation') }}">Baca panduan penggunaan @include('icon', ['icon' => 'arrow'])</a>
            @endif
        </article>
        <a class="btn primary" href="{{ route('portal') }}#catalog">@include('icon', ['icon' => 'grid']) Kembali ke portal</a>
    </div>
@endsection
