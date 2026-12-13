@extends('layout')
@section('title', $item['name'])
@push('assets')
    @vite('resources/js/lab.js')
@endpush
@section('body')
    <x-breadcrumb>{{ $item['name'] }}</x-breadcrumb>
    <div class="wrap detail {{ $item['color'] }}" data-application="{{ $slug }}">
        <section class="panel module-title">
            <div class="badge">@include('icon', ['icon' => $item['number']])</div>
            <div>
                <div class="chapter">Bab {{ $item['number'] }} · {{ $item['category'] }}</div>
                <h1>{{ $item['name'] }}</h1>
                <p>{{ $item['title'] }}</p>
            </div>
            <x-bookmark :slug="$slug" :name="$item['name']" />
        </section>
        <div class="lab-layout">
            <aside class="panel lab-index">
                <x-status :available="true" />
                <div id="lab-progress"></div>
                <progress aria-label="Progres belajar" max="{{ count($item['sections']) }}" value="0"></progress>
                <details open id="lab-menu">
                    <summary>Daftar subbab</summary>
                    <nav aria-label="Daftar subbab">
                        @foreach ($item['sections'] as $section)
                            <a href="#{{ Str::before($section, ' ') }}"><b>{{ Str::before($section, ' ') }}</b> <span>{{ Str::after($section, ' ') }}</span></a>
                        @endforeach
                    </nav>
                </details>
                <details>
                    <summary>Tujuan pembelajaran</summary>
                    <p>{{ $item['objective'] }}</p>
                    <h3>Pertanyaan pengantar</h3>
                    <p>{{ $item['question'] }}</p>
                    <a class="text-link" href="{{ route('datasets') }}">Lembah Puspa · Data simulasi</a>
                </details>
                <details>
                    <summary>Lingkup bab</summary>
                    <p>Daftar topik buku. Metode yang dapat dijalankan dijelaskan di panel praktikum.</p>
                    <ul>
                        @foreach ($item['features'] as $feature)
                            <li>{{ $feature }}</li>
                        @endforeach
                    </ul>
                </details>
            </aside>
            <section class="panel lab" aria-label="Praktikum">
                <noscript>Aktifkan JavaScript untuk mencoba praktikum di peramban.</noscript>
                <div id="experiment">
                    <div class="chapter" id="lesson-id"></div>
                    <h2 id="lesson-title" tabindex="-1"></h2>
                    <p id="task"></p>
                    <form id="parameters">
                        <div id="inputs"></div>
                        <div class="actions">
                            <button class="btn primary">Jalankan analisis</button>
                            <button type="reset" class="btn">Atur ulang</button>
                        </div>
                    </form>
                    <p role="alert" id="lab-message"></p>
                    <div id="result" aria-live="polite"></div>
                </div>
                <div class="actions" id="exports" hidden>
                    <button class="btn" id="json">Hasil JSON</button>
                    <button class="btn" id="csv">Tabel CSV</button>
                    <button class="btn" id="print">Cetak / PDF</button>
                </div>
                <details open>
                    <summary>Metode dan keterbatasan</summary>
                    <p id="method"></p>
                    <div class="actions">
                        <a class="text-link" href="https://github.com/yeriksinggalen/tourvia-ai/blob/main/resources/js/labs/{{ $slug }}.js" target="_blank" rel="noopener noreferrer">Kode sumber ↗</a>
                        <a class="text-link" id="reference" target="_blank" rel="noopener noreferrer"></a>
                    </div>
                </details>
                <details id="observations">
                    <summary>Data dan tabel hasil</summary>
                    <div id="tables"></div>
                </details>
                <div class="actions lab-steps">
                    <button class="btn" id="back">← Sebelumnya</button>
                    <button class="btn" id="completed">Tandai selesai</button>
                    <button class="btn" id="forward">Berikutnya →</button>
                </div>
            </section>
        </div>
        <x-chapter-navigation :apps="$apps" :previous="$previous" :next="$next" />
    </div>
@endsection
