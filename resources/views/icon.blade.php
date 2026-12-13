<svg class="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
@switch($icon)
@case('grid') <rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/> @break
@case('book') <path d="M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15"/> @break
@case('save') <path d="M7 3h10a2 2 0 0 1 2 2v16l-7-4.7L5 21V5a2 2 0 0 1 2-2Z"/> @break
@case('search') <circle cx="10.5" cy="10.5" r="7.25"/><path d="m16 16 5 5"/> @break
@case('arrow') <path d="M4 12h16m-7-7 7 7-7 7"/> @break
@case('up') <path d="M6 18 18 6M6 6h12v12"/> @break
@case('info') <circle cx="12" cy="12" r="9"/><path d="M12 16v-5m0-3v.1"/> @break
@case('close') <path d="m6 6 12 12M18 6 6 18"/> @break
@case('list') <path d="M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5"/> @break
@case('01') <path d="M7 3a3 3 0 0 0-3 4 4 4 0 0 0-1 7 4 4 0 0 0 3 5 3 3 0 0 0 6-1V6a3 3 0 0 0-5-3ZM4 7l2 1m-3 6 3-1m0 6v-3m3-5 3-2m0 6 4-3h4m-8-5h4l2-3m-6 13h4l2 3"/><circle cx="19" cy="4" r="1.5"/><circle cx="21" cy="12" r="1.5"/><circle cx="19" cy="20" r="1.5"/> @break
@case('02') <path d="M2 21h20M4 21V10h6v11m0-12V4l6-2v19m0-8h4v8M7 13v1m0 3v1m6-11v1m0 3v1m0 3v1"/><path d="M18 6q2-2 4 0m-2 3v.1"/> @break
@case('03') <ellipse cx="12" cy="6" rx="8" ry="3.5" fill="currentColor" fill-opacity=".14"/><path d="M4 6v12c0 4.6 16 4.6 16 0V6M4 12c0 4.6 16 4.6 16 0"/> @break
@case('04') <path d="M5 6 10 4m4 0 5 2M5 18l5 2m4 0 5-2M5 7l5 4m4 0 5-4M5 17l5-4m4 0 5 4M12 6v4m0 4v4"/><circle cx="4" cy="6" r="2"/><circle cx="4" cy="18" r="2"/><circle cx="12" cy="4" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="20" r="2"/><circle cx="20" cy="6" r="2"/><circle cx="20" cy="18" r="2"/> @break
@case('05') <path d="m2 7 10-5 10 5-10 5Zm0 5 10 5 10-5M2 17l10 5 10-5"/> @break
@case('06') <path d="M6 4h12q3 0 3 3v8q0 3-3 3h-8l-6 4v-5q-2-1-2-3V8q0-4 4-4Z"/><path d="M6 11h.1M9 9v4m3-6v8m3-6v4m3-2h.1"/> @break
@case('07') <path d="M3 8V3h5m8 0h5v5M3 16v5h5m8 0h5v-5M2 12Q12 0 22 12 12 24 2 12Z"/><circle cx="12" cy="12" r="3"/> @break
@case('08') <path d="M10 3q1 9 9 10-8 1-9 9-1-8-8-9 7-1 8-10ZM19 2v6m-3-3h6m-3 12v4m-2-2h4"/> @break
@case('09') <path d="M21 12a9 9 0 0 1-12 8l-6 1 1-6a9 9 0 1 1 17-3Z M8 14q4 5 8 0M9 10v-.5m6 0v.5"/> @break
@case('10') <path d="M3 3v18h18M6 14l5-5 4 3 6-8m-5 0h5v5M8 18v-1m5 1v-3m5 3v-5"/> @break
@case('11') <path d="m2 6 6-3 8 3 6-3v15l-6 3-8-3-6 3ZM8 3v15m8-12v15"/> @break
@case('12') <circle cx="12" cy="12" r="9.5"/><path d="M3 12h18M12 2.5Q2 12 12 21.5 22 12 12 2.5ZM5 6q7 4 14 0M5 18q7-4 14 0"/> @break
@case('13') <path d="M3 9h5l12-5v16L8 15H3ZM8 9v6l2 6H6l-2-6m18-5v4"/> @break
@case('14') <path d="M6 18C-2 4 15 8 20 2q4 21-14 16Zm-3 4 12-12"/> @break
@case('15') <path d="m12 2 9 4q0 13-9 16Q3 19 3 6Zm-4 10 3 3 5-6"/> @break
@case('github')
    <path stroke="none" fill="currentColor" d="M12 .8a11.5 11.5 0 0 0-3.6 22.42c.58.1.79-.25.79-.56v-2.15c-3.21.7-3.89-1.36-3.89-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.71.08-.7.08-.7 1.16.09 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.74-1.55-2.56-.29-5.26-1.28-5.26-5.69 0-1.26.45-2.29 1.19-3.1-.12-.3-.51-1.47.11-3.06 0 0 .97-.31 3.16 1.18a11.1 11.1 0 0 1 5.76 0c2.19-1.49 3.15-1.18 3.15-1.18.63 1.59.24 2.76.12 3.06.74.81 1.19 1.84 1.19 3.1 0 4.42-2.7 5.39-5.27 5.68.42.36.79 1.06.79 2.14v3.16c0 .31.21.67.8.55A11.5 11.5 0 0 0 12 .8Z"/> @break
@case('history') <path d="M3 4v5h5M3 9a9 9 0 1 1 .3 7M12 7v5l3 2"/> @break
@case('menu') <path d="M3 5h18M3 12h18M3 19h18"/> @break
@case('down') <path d="m6 9 6 6 6-6"/> @break
@case('filter') <path d="M3 7h4m4 0h10M3 17h10m4 0h4"/><circle cx="9" cy="7" r="2.3"/><circle cx="15" cy="17" r="2.3"/> @break
@case('layers') <path d="m2 7 10-5 10 5-10 5Zm0 5 10 5 10-5M2 17l10 5 10-5"/> @break
@endswitch
</svg>
