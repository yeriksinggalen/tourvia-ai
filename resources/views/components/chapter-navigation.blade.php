@props(['previous' => null, 'next' => null, 'apps'])
<nav class="pager" aria-label="Navigasi bab">
    @if ($previous)
        <a rel="prev" href="{{ route('applications.show', $previous) }}">@include('icon', ['icon' => 'arrow']) {{ $apps[$previous]['name'] }}</a>
    @endif
    <a class="btn" href="{{ route('portal') }}#catalog">@include('icon', ['icon' => 'grid']) Kembali ke portal</a>
    @if ($next)
        <a rel="next" href="{{ route('applications.show', $next) }}">{{ $apps[$next]['name'] }} @include('icon', ['icon' => 'arrow'])</a>
    @endif
</nav>
