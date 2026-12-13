@extends('layout')
@section('title', request()->routeIs('portal') ? 'Tourism Intelligence Platform' : 'Direktori Aplikasi')
@section('body')
    @if (request()->routeIs('portal'))
        <section class="hero">
            <x-landscape />
            <div class="wrap">
                <div class="hero-copy">
                    <h1>TOURVIA <strong>AI</strong></h1>
                    <p class="tagline">Tourism Intelligence Platform</p>
                    <div class="book-title">
                        <h2>Kecerdasan Artifisial dalam Pariwisata</h2>
                        <p>Konsep, Metode, dan Implementasi</p>
                    </div>
                    <p class="intro">Platform pendamping buku untuk mengeksplorasi konsep, simulasi, dan implementasi kecerdasan artifisial dalam pariwisata.</p>
                    <div class="actions">
                        <a class="btn primary" href="#catalog">@include('icon', ['icon' => 'grid']) Jelajahi Aplikasi</a>
                        <a class="btn" href="{{ route('documentation') }}">@include('icon', ['icon' => 'book']) Panduan</a>
                    </div>
                </div>
            </div>
        </section>
    @else
        <x-breadcrumb>Applications</x-breadcrumb>
    @endif

    <section id="catalog" class="wrap" aria-labelledby="heading">
        <div class="catalog-heading">
            <div class="flex items-center gap-3">
                @if (request()->routeIs('portal'))
                    <h2 id="heading">Direktori Aplikasi</h2>
                @else
                    <h1 id="heading">Direktori Aplikasi</h1>
                @endif
                <output id="count" aria-live="polite" aria-label="Jumlah aplikasi">{{ count($apps) }}</output>
            </div>
            <div class="shelves" role="group" aria-label="Koleksi aplikasi">
                <button data-shelf="pins" aria-pressed="false">@include('icon', ['icon' => 'save']) Favorit</button>
                <button data-shelf="recent" aria-pressed="false">@include('icon', ['icon' => 'history']) Terakhir Dibuka</button>
            </div>
        </div>
        <div class="tools">
            <label class="control search">
                @include('icon', ['icon' => 'search'])
                <input id="query" type="search" aria-label="Cari aplikasi, bab, atau subbab" placeholder="Cari aplikasi, bab, atau subbab..." maxlength="120" autocomplete="off">
            </label>
            <label class="control filter">
                @include('icon', ['icon' => 'filter'])
                <select id="category" aria-label="Filter kategori">
                    <option value="">Semua Kategori</option>
                    @foreach ($categories as $category)
                        <option>{{ $category }}</option>
                    @endforeach
                </select>
                @include('icon', ['icon' => 'down'])
            </label>
            <div class="views" role="group" aria-label="Tampilan">
                @foreach (['grid' => 'Kisi', 'list' => 'Daftar'] as $view => $label)
                    <button aria-label="{{ $label }}" title="{{ $label }}" data-view="{{ $view }}" aria-pressed="{{ $view === 'grid' ? 'true' : 'false' }}">
                        @include('icon', ['icon' => $view])
                    </button>
                @endforeach
            </div>
        </div>
        <div id="cards">
            @foreach ($apps as $slug => $item)
                <article class="card {{ $item['color'] }}" data-slug="{{ $slug }}" data-category="{{ $item['category'] }}"
                    data-search="{{ $item['name'].' '.$item['title'].' '.$item['description'].' '.implode(' ', $item['sections']).' '.implode(' ', $item['features']) }}">
                    <div class="badge">@include('icon', ['icon' => $item['number']])</div>
                    <div class="summary">
                        <div class="chapter">Bab {{ $item['number'] }}</div>
                        <h3>{{ $item['name'] }}</h3>
                    </div>
                    <x-bookmark :slug="$slug" :name="$item['name']" />
                    <p>{{ $item['description'] }}</p>
                    <div class="card-foot">
                        <x-status :available="$slug === 'ai-explorer'" />
                        <a class="access" href="{{ route('applications.show', $slug) }}" aria-label="Buka Aplikasi {{ $item['name'] }}">
                            Buka Aplikasi @include('icon', ['icon' => 'arrow'])
                        </a>
                    </div>
                </article>
            @endforeach
        </div>
        <div id="empty" hidden>
            <h3></h3>
            <p></p>
            <button class="btn" id="reset">Lihat semua aplikasi</button>
        </div>
    </section>
@endsection
