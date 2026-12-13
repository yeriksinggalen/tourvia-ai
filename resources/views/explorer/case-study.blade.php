<p>Anda punya waktu terbatas di Lembah Puspa. Pilih satu kegiatan yang sesuai dengan minat Anda. Ubah satu parameter lalu hitung kembali untuk membandingkan hasil.</p>
<div class="sample-line">
    <b>Data simulasi · 6 kegiatan</b>
    <a class="text-link" download="lembah-puspa.json" href="{{ route('applications.explorer.dataset') }}">Unduh dataset JSON</a>
</div>
@if (config('tourvia.static'))
    <script type="application/json" id="static-attractions">{!! Illuminate\Support\Js::encode($dataset) !!}</script>
@endif
<form id="ranking" action="{{ config('tourvia.static') ? '#1.6' : route('applications.explorer.rank') }}" method="get">
    <fieldset>
        <legend>Batas perjalanan</legend>
        <label>Anggaran per orang (Rp)<input name="budget" type="number" value="50000" min="0" max="100000" required></label>
        <label>Waktu (menit)<input name="minutes" type="number" value="90" min="0" max="180" required></label>
        <small>Di luar waktu dan biaya transportasi.</small>
    </fieldset>
    <fieldset>
        <legend>Bobot preferensi</legend>
        @foreach (['nature' => ['Alam', 5], 'culture' => ['Budaya', 2], 'quiet' => ['Ketenangan', 3]] as $field => [$label, $value])
            <label class="weight">{{ $label }}
                <input type="range" min="0" max="5" value="{{ $value }}" name="{{ $field }}">
                <output>{{ $value }}</output>
            </label>
        @endforeach
        <small>0 berarti diabaikan, 5 berarti sangat penting.</small>
    </fieldset>
    <div class="actions">
        <button class="btn primary">Hitung rekomendasi</button>
        <button type="reset" class="btn">Atur ulang</button>
    </div>
</form>
<p id="rank-error" role="alert"></p>
<div id="rank-results" hidden>
    <div aria-live="polite">
        <h3 id="rank-title"></h3>
        <p id="rank-summary"></p>
        <p id="rank-interpretation"></p>
        <div id="ranking-bars"></div>
        <p id="exclusions"></p>
        <p id="comparison"></p>
    </div>
    <div class="actions">
        <button id="export-result" class="btn">Hasil JSON</button>
        <button id="export-csv" class="btn">Tabel CSV</button>
        <button data-print class="btn">Cetak / PDF</button>
    </div>
</div>
<details>
    <summary>Data masukan dan skala atribut</summary>
    <p>{{ $dataset['source'] }} {{ $dataset['scale'] }}</p>
    <div class="table-wrap">
        <table>
            <thead><tr><th>Kegiatan</th><th>Rupiah</th><th>Menit</th><th>Alam</th><th>Budaya</th><th>Ketenangan</th></tr></thead>
            <tbody>
                @foreach ($dataset['attractions'] as $row)
                    <tr>
                        @foreach (['name', 'price', 'minutes', 'nature', 'culture', 'quiet'] as $column)
                            <td>{{ $row[$column] }}</td>
                        @endforeach
                    </tr>
                @endforeach
            </tbody>
        </table>
    </div>
</details>
<details>
    <summary>Metode, evaluasi, dan keterbatasan</summary>
    <p>Penyaringan berbasis aturan menyingkirkan kegiatan yang melebihi salah satu batas. Metode <i>weighted sum</i> menggabungkan tiga atribut manfaat dengan skala yang sama.</p>
    <div class="example"><b>Sᵢ = 100 × Σⱼ(wⱼ × xᵢⱼ) / (5 × Σⱼwⱼ)</b>
        <p>Bobot w berasal dari pengguna. Nilai x adalah atribut kegiatan. Jumlah bobot harus positif. Skor lebih tinggi berarti lebih sesuai dengan prioritas yang dipilih.</p>
    </div>
    <p>Urutan memakai jumlah hasil kali sebelum pembulatan. Jika seri, biaya lebih rendah diutamakan, lalu kode kegiatan. Sistem tidak mempelajari pola dari wisatawan dan tidak memprediksi kepuasan.</p>
    <p>Untuk uji sensitivitas, naikkan bobot budaya dan biarkan batas lain tetap. Bandingkan peringkat pertama. Skor tinggi pada satu atribut dapat mengimbangi atribut yang rendah. Kapasitas, cuaca, dan waktu tempuh belum diperhitungkan.</p>
    <a class="text-link" href="https://api.crossref.org/works/10.1287/ited.2013.0124" target="_blank" rel="noopener noreferrer">Tofallis · Add or Multiply? · Metadata Crossref (10.1287/ited.2013.0124)</a>
</details>
<details>
    <summary>Kode sumber perhitungan · {{ config('tourvia.static') ? 'JavaScript' : 'PHP' }}</summary>
    <pre><code>{{ $algorithm }}</code></pre>
</details>
