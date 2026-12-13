<nav class="breadcrumb wrap" aria-label="Jejak navigasi">
    <a href="{{ route('portal') }}">Home</a>
    @if (request()->routeIs('applications.show', 'applications.explorer.index'))
        <a href="{{ route('applications.index') }}">Applications</a>
    @endif
    <span aria-current="page">{{ $slot }}</span>
</nav>
