@extends('layout')
@section('title', $item['name'])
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
        <div class="detail-grid">
            <aside class="panel">
                <x-status />
                <p>{{ $item['description'] }}</p>
                <h2>Tujuan pembelajaran</h2>
                <p>{{ $item['objective'] }}</p>
                <h2>Pertanyaan pengantar</h2>
                <p>{{ $item['question'] }}</p>
                <h2>Studi kasus</h2>
                <a class="text-link" href="{{ route('datasets') }}">Lembah Puspa · Data simulasi @include('icon', ['icon' => 'arrow'])</a>
            </aside>
            <div>
                <section class="panel">
                    <h2>Daftar subbab</h2>
                    <ol class="topics">
                        @foreach ($item['sections'] as $section)
                            <li><b>{{ Str::before($section, ' ') }}</b> {{ Str::after($section, ' ') }}</li>
                        @endforeach
                    </ol>
                </section>
                <section class="panel features">
                    <h2>Rencana fitur</h2>
                    <p>Fitur berikut belum tersedia untuk praktikum.</p>
                    <ul>
                        @foreach ($item['features'] as $feature)
                            <li>{{ $feature }}</li>
                        @endforeach
                    </ul>
                </section>
            </div>
        </div>
        <x-chapter-navigation :apps="$apps" :previous="$previous" :next="$next" />
    </div>
@endsection
