@props(['items', 'kind', 'apps'])
<div data-options class="{{ $kind }}">
    <div class="choices">
        @foreach ($items as $choice)
            @if (!$loop->first && in_array($kind, ['timeline', 'system'], true))
                <span class="connector" aria-hidden="true">{{ $kind === 'system' ? '→' : '' }}</span>
            @endif
            <button data-choice="{{ $loop->index }}" aria-pressed="{{ $loop->first ? 'true' : 'false' }}">{{ $choice['label'] }}</button>
        @endforeach
    </div>
    <div aria-live="polite">
        @foreach ($items as $choice)
            <article class="explanation" data-detail="{{ $loop->index }}" @if(!$loop->first) hidden @endif>
                <h3>{{ $choice['title'] }}</h3>
                <p>{{ $choice['body'] }}</p>
                <div class="example">
                    <b>{{ $kind === 'risks' ? 'Langkah mitigasi' : 'Contoh dalam pariwisata' }}</b>
                    <p>{{ $choice['example'] }}</p>
                </div>
                @isset($choice['check'])
                    <p><b>Refleksi</b> · {{ $choice['check'] }}</p>
                @endisset
                @isset($choice['source'])
                    <a class="text-link" href="{{ $choice['source'] }}" target="_blank" rel="noopener noreferrer">Sumber · {{ parse_url($choice['source'], PHP_URL_HOST) }} @include('icon', ['icon' => 'up'])</a>
                @endisset
                @isset($choice['chapters'])
                    <div class="branches">
                        @foreach ($choice['chapters'] as $chapter)
                            <a href="{{ route('applications.show', $chapter) }}">
                                @include('icon', ['icon' => $apps[$chapter]['number']])
                                <span>Bab {{ $apps[$chapter]['number'] }}<br>{{ $apps[$chapter]['name'] }}</span>
                            </a>
                        @endforeach
                    </div>
                @endisset
            </article>
        @endforeach
    </div>
</div>
