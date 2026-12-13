<p>Bagaimana jumlah rekaman yang memuat dua kelompok istilah berubah dari tahun ke tahun? Pilih kueri untuk melihat hasil di Europe PMC.</p>
<div class="choices" id="trend-options">
    @foreach ($trends['series'] as $series)
        <button data-series="{{ $loop->index }}" aria-pressed="{{ $loop->first ? 'true' : 'false' }}">{{ ucfirst($series['term']) }}</button>
    @endforeach
</div>
@foreach ($trends['series'] as $series)
    <figure class="trend" data-chart="{{ $loop->index }}" @if(!$loop->first) hidden @endif>
        <figcaption>Tourism + {{ $series['term'] }} · {{ array_sum($series['counts']) }} rekaman</figcaption>
        <div class="histogram">
            @foreach ($series['counts'] as $year => $count)
                <div>
                    <button data-year="{{ $year }}" data-count="{{ $count }}" aria-label="{{ $year }}, {{ $count }} rekaman" aria-pressed="{{ $loop->last ? 'true' : 'false' }}">
                        {{ $count }}
                        <span style="--height: {{ $count / $ceiling * 100 }}%"></span>
                    </button>
                    <small>{{ $year }}</small>
                </div>
            @endforeach
        </div>
        <p aria-live="polite" class="year-note"></p>
        <small>Pilih batang untuk membandingkannya dengan tahun sebelumnya. Kedua grafik menggunakan skala 0–{{ $ceiling }} rekaman.</small>
        <details>
            <summary>Kueri dan cara penghitungan</summary>
            <pre>{{ $series['query'] }}</pre>
            <p>Kueri menelusuri judul atau abstrak. Setiap pasangan sumber dan ID unik dihitung sekali per kueri, lalu dikelompokkan berdasarkan tahun publikasi. Jumlah rekaman diperiksa terhadap hitCount API.</p>
            <a class="text-link" target="_blank" rel="noopener noreferrer" href="{{ $series['url'] }}">Jalankan kembali di Europe PMC @include('icon', ['icon' => 'up'])</a>
        </details>
    </figure>
@endforeach
<div class="example">
    <b>Data indeks · Europe PMC · 13 Desember 2026</b>
    <p>{{ $trends['limitations'] }} Angka nol berarti tidak ada rekaman yang cocok di indeks ini. Grafik tidak mewakili semua publikasi pariwisata dan kedua seri tidak boleh dijumlahkan.</p>
</div>
<div class="actions">
    <a class="text-link" href="{{ $trends['terms'] }}" target="_blank" rel="noopener noreferrer">Ketentuan EMBL-EBI</a>
    <a class="btn" download="explorer-trends.json" href="{{ route('applications.explorer.trends') }}">Unduh agregat JSON</a>
    <button class="btn" data-print>Cetak / PDF</button>
</div>
