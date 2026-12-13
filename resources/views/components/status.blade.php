@props(['available' => false])
<span @class(['status', 'available' => $available])>{{ $available ? 'Siap dipelajari' : 'Dalam pengembangan' }}</span>
