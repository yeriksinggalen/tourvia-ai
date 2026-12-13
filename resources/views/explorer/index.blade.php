@extends('layout')
@section('title', 'AI Explorer')
@push('assets')
    @vite('resources/js/explorer.js')
@endpush
@section('body')
    <x-breadcrumb>AI Explorer</x-breadcrumb>
    <div class="wrap explorer orange" data-application="ai-explorer">
        <div class="explorer-title">
            <div class="badge">@include('icon', ['icon' => '01'])</div>
            <div>
                <div class="chapter">Bab 01 · {{ $item['category'] }}</div>
                <h1>AI Explorer</h1>
                <p>{{ $item['title'] }}</p>
            </div>
            <x-bookmark slug="ai-explorer" name="AI Explorer" />
            <nav aria-label="Akses cepat">
                <a href="#1.6" class="btn primary">@include('icon', ['icon' => 'filter']) Simulasi</a>
                <a href="#1.10" class="btn">@include('icon', ['icon' => '15']) Evaluasi</a>
            </nav>
        </div>
        <noscript>Aktifkan JavaScript untuk membuka materi interaktif dan menjalankan simulasi.</noscript>
        <div class="workbench" id="workbench">
            <aside class="panel syllabus">
                <div class="progress-label"><b>Progres belajar</b><span id="progress-label">0 dari 10</span></div>
                <progress max="10" value="0" aria-label="Subbab selesai"></progress>
                <details id="syllabus" open>
                    <summary>Daftar subbab @include('icon', ['icon' => 'down'])</summary>
                    <nav aria-label="Daftar subbab">
                        @foreach (['Pendahuluan', 'Konsep AI', 'Sejarah AI', 'Paradigma & klasifikasi', 'Sistem pariwisata', 'Simulasi rekomendasi', 'Peta keilmuan', 'Tren penelitian', 'Peluang & risiko', 'Evaluasi'] as $label)
                            <a href="#1.{{ $loop->iteration }}" title="{{ $item['sections'][$loop->index] }}" @if($loop->first) aria-current="step" @endif>
                                <span>1.{{ $loop->iteration }}</span>{{ $label }}<i aria-hidden="true"></i>
                            </a>
                        @endforeach
                    </nav>
                </details>
                <small id="local-note">Progres tersimpan di peramban ini.</small>
            </aside>
            <div class="panel lesson-panel">
                @foreach ($item['sections'] as $section)
                    <section data-section="1.{{ $loop->iteration }}" @if(!$loop->first) hidden @endif>
                        <div class="chapter">Subbab 1.{{ $loop->iteration }}</div>
                        <h2 tabindex="-1">{{ Str::after($section, ' ') }}</h2>
                        @switch($loop->iteration)
                            @case(1)
                                <p>Dua wisatawan punya waktu yang sama, tetapi minat mereka berbeda. Bagaimana sistem memilih kegiatan yang cocok untuk masing-masing?</p>
                                <div data-options>
                                    <div class="valley">
                                        <img src="{{ asset('portal/lembah-puspa.webp') }}" width="1942" height="809" alt="Ilustrasi Lembah Puspa dengan air terjun, teras sawah, dan desa perajin">
                                        <span>Lembah Puspa · Data simulasi</span>
                                        @foreach (array_slice($dataset['attractions'], 0, 3) as $place)
                                            <button aria-label="{{ $place['name'] }}" data-choice="{{ $loop->index }}" aria-pressed="{{ $loop->first ? 'true' : 'false' }}">{{ $loop->iteration }}</button>
                                        @endforeach
                                    </div>
                                    <div aria-live="polite">
                                        @foreach (array_slice($dataset['attractions'], 0, 3) as $place)
                                            <div class="place" data-detail="{{ $loop->index }}" @if(!$loop->first) hidden @endif>
                                                <div><h3>{{ $place['name'] }}</h3><p>{{ $place['minutes'] }} menit · Rp{{ number_format($place['price'], 0, ',', '.') }} per orang</p></div>
                                                <a class="text-link" href="#1.6">Uji preferensi @include('icon', ['icon' => 'arrow'])</a>
                                            </div>
                                        @endforeach
                                    </div>
                                </div>
                                <small>Pilih penanda 1–3 untuk membandingkan contoh kegiatan di destinasi fiktif ini.</small>
                                <h3>Tujuan pembelajaran</h3>
                                <p>{{ $item['objective'] }}</p>
                                <h3>Pertanyaan pengantar</h3>
                                <p>{{ $item['question'] }}</p>
                                <details>
                                    <summary>Materi pendamping Bab 1</summary>
                                    <p>Judul subbab mengikuti naskah buku. Contoh, aktivitas, ilustrasi, dan evaluasi disusun untuk latihan di portal.</p>
                                    <ul class="feature-list">
                                        @foreach ($item['features'] as $feature)
                                            <li><a href="#1.{{ [2,3,4,4,5,6,7,8,9,6,10][$loop->index] }}">{{ $feature }}</a></li>
                                        @endforeach
                                    </ul>
                                </details>
                            @break
                            @case(6)
                                @include('explorer.case-study')
                            @break
                            @case(8)
                                @include('explorer.research')
                            @break
                            @case(10)
                                @include('explorer.quiz')
                            @break
                            @default
                                @include('explorer.lessons', ['number' => $loop->iteration])
                        @endswitch
                    </section>
                @endforeach
                <div class="lesson-nav">
                    <a id="back-step" class="text-link" hidden>@include('icon', ['icon' => 'arrow']) Sebelumnya</a>
                    <button class="btn" id="complete-step" aria-pressed="false">Tandai selesai</button>
                    <a id="next-step" class="btn primary" href="#1.2">Lanjut @include('icon', ['icon' => 'arrow'])</a>
                </div>
            </div>
        </div>
        <x-chapter-navigation :apps="$apps" next="smart-destination" />
    </div>
@endsection
