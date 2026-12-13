<div class="landscape" aria-hidden="true">
    <img src="{{ asset('portal/danau.webp') }}" alt="" fetchpriority="high" width="1942" height="809">
    <svg viewBox="0 0 960 400" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <g id="node">
                <circle r="9" fill="white" fill-opacity=".4"/>
                <circle r="5" fill="#ff751e" stroke="white" stroke-width="2"/>
            </g>
            <g id="pin">
                <path d="M0 0Q-16-16-16-25a16 16 0 1 1 32 0Q16-16 0 0Z" fill="#ff6a17" stroke="white" stroke-width="2"/>
                <circle cy="-25" r="6" fill="white"/>
            </g>
        </defs>
        <g stroke="#ff873e" stroke-width="1.3" stroke-linecap="round" opacity=".8">
            <path d="M170 110h58l30-30h39l32 32h52l50-50h93m-142 50 33-2 31-31h40"/>
            <path d="M197 190h36l39-39h32m-11-96h25l26 26v28m-169 154h45l44-44h30l34-34v-40"/>
            <path d="M221 95h-18m52-30 6-6h12m77 41V66l29-29h23" opacity=".65"/>
        </g>
        <g stroke="white" stroke-width="1.4" opacity=".88">
            <path d="M337 121h70l37 37h66l42-42h43M372 133l64 64h22l57-57h32M288 241h48l59-59h26m290 49 45-45h54l30-30h54"/>
            <path d="M584 307h73l20 20h38l28 28h63M290 286h55l24 24h76l60 60h66m-107-46h59l30-30h53"/>
        </g>
        @foreach ([[228,110],[170,110],[293,55],[402,37],[524,62],[486,79],[197,190],[264,219],[395,182],[444,158],[547,140],[810,186],[894,156],[369,310],[523,324],[657,307],[806,355],[571,370]] as [$x,$y])
            <use href="#node" x="{{ $x }}" y="{{ $y }}"/>
        @endforeach
        <use href="#pin" transform="translate(551 117) scale(.9)"/>
        <use href="#pin" transform="translate(779 187) scale(.76)"/>
        <use href="#pin" transform="translate(298 257) scale(.72)"/>
        <g transform="translate(334 122)" class="chip">
            <rect x="-28" y="-28" width="56" height="56" rx="13" fill="white" stroke="#ff7a23" stroke-width="2"/>
            <g stroke="#ff731a" stroke-width="2.2" stroke-linecap="round">
                @foreach ([0,90,180,270] as $angle)
                    <path transform="rotate({{ $angle }})" d="M-14-28v-6M0-28v-6M14-28v-6"/>
                @endforeach
                <rect x="-20" y="-20" width="40" height="40" rx="6"/>
                <path d="m-12 8 6-16h2L2 8m-11-5h9M10-8V8" stroke-width="3"/>
            </g>
        </g>
    </svg>
</div>
