@props(['slug', 'name'])
<button type="button" class="pin" data-pin="{{ $slug }}" data-name="{{ $name }}" aria-label="Simpan {{ $name }}" aria-pressed="false">
    @include('icon', ['icon' => 'save'])
</button>
