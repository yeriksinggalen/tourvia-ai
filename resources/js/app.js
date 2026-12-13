const one = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];

function read(key) {
    try {
        return localStorage.getItem('tourvia.' + key);
    } catch {
        return null;
    }
}

function readList(key) {
    try {
        const items = JSON.parse(read(key));
        return Array.isArray(items) ? items.filter(item => typeof item === 'string') : [];
    } catch {
        return [];
    }
}

let toastTimer;
function announce(text) {
    const notice = one('#notice');
    notice.textContent = text;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => notice.textContent = '', 2500);
}

function write(key, value) {
    try {
        localStorage.setItem('tourvia.' + key, value);
        return true;
    } catch {
        announce('Penyimpanan peramban tidak tersedia. Perubahan hanya berlaku di halaman ini.');
        return false;
    }
}

const menu = one('#menu');
function toggleNavigation(open) {
    menu.setAttribute('aria-expanded', String(open));
    one('#navigation').classList.toggle('open', open);
}

menu.addEventListener('click', () => toggleNavigation(menu.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click', event => {
    if (!menu.contains(event.target)) toggleNavigation(false);
});
document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
        toggleNavigation(false);
        menu.focus();
    }
});

let pins = new Set(readList('pins'));
let recent = readList('recent');
const current = one('[data-application]')?.dataset.application;
if (current) {
    recent = [current, ...recent.filter(slug => slug !== current)].slice(0, 15);
    write('recent', JSON.stringify(recent));
}

const query = one('#query');
const category = one('#category');
const cards = all('.card');
const normalize = text => text.toLocaleLowerCase('id').trim().replace(/\s+/g, ' ');
const index = cards.map(card => normalize(card.dataset.search));
let shelf = '';

function render() {
    for (const button of all('[data-pin]')) {
        const saved = pins.has(button.dataset.pin);
        button.setAttribute('aria-pressed', String(saved));
        button.title = (saved ? 'Hapus dari favorit · ' : 'Simpan · ') + button.dataset.name;
        button.setAttribute('aria-label', button.title);
    }
    if (!query) return;

    const term = normalize(query.value);
    const chapter = term.match(/^(?:bab\s*)?(\d{1,2})$/);
    const subsection = /^\d+\.\d+$/.test(term);
    let count = 0;
    cards.forEach((card, i) => {
        const { slug, category: group } = card.dataset;
        let matches = index[i].includes(term);
        if (chapter) matches = i + 1 === Number(chapter[1]);
        if (subsection) matches = index[i].includes(' ' + term + ' ');
        if (category.value && group !== category.value) matches = false;
        if (shelf === 'pins' && !pins.has(slug)) matches = false;
        if (shelf === 'recent' && !recent.includes(slug)) matches = false;
        card.hidden = !matches;
        if (matches) count++;
    });
    one('#count').value = count;
    one('#empty').hidden = count > 0;
    if (!count) {
        let title = 'Aplikasi tidak ditemukan';
        let hint = 'Coba kata kunci atau kategori lain.';
        if (shelf === 'pins' && !pins.size) {
            title = 'Belum ada aplikasi favorit';
            hint = 'Gunakan ikon penanda pada kartu untuk menyimpan aplikasi.';
        } else if (shelf === 'recent' && !recent.length) {
            title = 'Belum ada riwayat';
            hint = 'Aplikasi yang Anda buka akan muncul di sini.';
        }
        one('#empty h3').textContent = title;
        one('#empty p').textContent = hint;
    }
}

function showShelf(selection) {
    shelf = selection;
    for (const button of all('[data-shelf]')) {
        button.setAttribute('aria-pressed', String(button.dataset.shelf === shelf));
    }
    const ordered = shelf === 'recent'
        ? [...cards].sort((a, b) => recent.indexOf(a.dataset.slug) - recent.indexOf(b.dataset.slug))
        : cards;
    one('#cards').append(...ordered);
    render();
}

function setView(view) {
    one('#cards').classList.toggle('list', view === 'list');
    for (const button of all('[data-view]')) {
        button.setAttribute('aria-pressed', String(button.dataset.view === view));
    }
}

for (const button of all('[data-pin]')) {
    button.addEventListener('click', () => {
        const { pin: slug, name } = button.dataset;
        const add = !pins.has(slug);
        if (add) pins.add(slug);
        else pins.delete(slug);
        if (write('pins', JSON.stringify([...pins]))) {
            announce(name + (add ? ' disimpan ke favorit' : ' dihapus dari favorit'));
        }
        render();
    });
}

if (query) {
    for (const button of all('[data-shelf]')) {
        button.addEventListener('click', () => showShelf(shelf === button.dataset.shelf ? '' : button.dataset.shelf));
    }
    for (const button of all('[data-view]')) {
        button.addEventListener('click', () => {
            setView(button.dataset.view);
            write('view', button.dataset.view);
        });
    }
    query.addEventListener('input', render);
    category.addEventListener('change', render);
    one('#reset').addEventListener('click', () => {
        query.value = '';
        category.value = '';
        showShelf('');
        query.focus();
    });
    setView(read('view') === 'list' ? 'list' : 'grid');
}
render();

function sync() {
    pins = new Set(readList('pins'));
    recent = readList('recent');
    if (query) {
        setView(read('view') === 'list' ? 'list' : 'grid');
        showShelf(shelf);
    } else {
        render();
    }
}
window.addEventListener('pageshow', event => {
    if (event.persisted) sync();
});
window.addEventListener('storage', sync);
