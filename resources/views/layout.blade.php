<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="Jelajahi 15 aplikasi pendamping buku Kecerdasan Artifisial dalam Pariwisata di TOURVIA AI.">
    <title>@yield('title') · TOURVIA AI</title>
    <link rel="icon" type="image/svg+xml" href="{{ asset('portal/brand.svg') }}">
    @fonts
    @vite(['resources/css/app.css', 'resources/js/app.js'])
    @stack('assets')
</head>
<body>
    <a href="#main" class="skip">Lewati navigasi</a>
    <header>
        <div class="wrap topbar">
            <x-brand />
            <nav id="navigation" aria-label="Navigasi utama">
                @foreach (['portal' => 'Home', 'applications.index' => 'Applications', 'datasets' => 'Datasets', 'documentation' => 'Documentation', 'research' => 'Research', 'about' => 'About'] as $route => $label)
                    <a href="{{ route($route) }}" @if(request()->routeIs($route === 'applications.index' ? 'applications.*' : $route)) aria-current="page" @endif>{{ $label }}</a>
                @endforeach
            </nav>
            <a class="github" href="https://github.com/yeriksinggalen/tourvia-ai" target="_blank" rel="noopener noreferrer">
                @include('icon', ['icon' => 'github']) GitHub @include('icon', ['icon' => 'up'])
            </a>
            <button id="menu" aria-label="Menu navigasi" aria-controls="navigation" aria-expanded="false">
                @include('icon', ['icon' => 'menu'])
            </button>
        </div>
    </header>
    <main id="main">@yield('body')</main>
    <footer>
        <div class="wrap">
            <div class="footer-top">
                <div>
                    <x-brand />
                    <p>Tourism Intelligence Platform</p>
                </div>
                <div>
                    <b>Kecerdasan Artifisial dalam Pariwisata</b>
                    <p>Dr. Yerik Afrianto Singgalen, M.Si., M.Kom.</p>
                    <p>Buku referensi · Rencana terbit 2027</p>
                </div>
                <nav aria-label="Tautan tambahan">
                    <a href="{{ route('documentation') }}">Documentation</a>
                    <a href="{{ route('research') }}#availability">Data and Software Availability</a>
                    <a href="https://github.com/yeriksinggalen/tourvia-ai" target="_blank" rel="noopener noreferrer">GitHub @include('icon', ['icon' => 'up'])</a>
                </nav>
            </div>
            <p class="copyright">© {{ now()->year }} TOURVIA AI</p>
        </div>
    </footer>
    <div id="notice" role="status"></div>
</body>
</html>
