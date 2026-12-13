import { rankAttractions } from './rank-attractions.js';

const form = document.querySelector('#ranking');
const results = document.querySelector('#rank-results');
const error = document.querySelector('#rank-error');
const submit = form.querySelector('button');
const bars = document.querySelector('#ranking-bars');
const number = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 2 });
let previous;
let current;
let pending;

function invalidate() {
    pending?.abort();
    submit.disabled = false;
    submit.textContent = 'Hitung rekomendasi';
    results.hidden = true;
    error.textContent = '';
    for (const slider of form.querySelectorAll('[type=range]')) {
        slider.nextElementSibling.value = slider.value;
    }
}

function render(data) {
    const { ranked, excluded, parameters } = data;
    const best = ranked[0];
    document.querySelector('#rank-title').textContent = !best ? 'Tidak ada kegiatan yang memenuhi batas' : best.points ? 'Pilihan teratas · ' + best.name : 'Tidak ada kecocokan minat';
    document.querySelector('#rank-summary').textContent = best
        ? ranked.length + ' kegiatan memenuhi batas. Skor menunjukkan kecocokan dengan bobot Anda pada skala 0–100.'
        : 'Coba tambah waktu atau anggaran. Lihat biaya dan durasi pada tabel data masukan.';
    const interpretation = document.querySelector('#rank-interpretation');
    interpretation.textContent = '';
    if (best && best.points === 0) {
        interpretation.textContent = 'Tidak ada pilihan yang mendapat poin untuk minat Anda. Periksa kembali batas perjalanan.';
    } else if (best) {
        const contributions = { Alam: best.products.nature, Budaya: best.products.culture, Ketenangan: best.products.quiet };
        const highest = Math.max(...Object.values(contributions));
        const drivers = Object.keys(contributions).filter(name => contributions[name] === highest);
        interpretation.textContent = 'Kontribusi terbesar untuk ' + best.name + ' berasal dari ' +
            drivers.join(' dan ').toLowerCase() + ' (' + highest + ' dari ' + best.points + ' poin mentah per atribut).';
        if (ranked[1]?.points === best.points) {
            interpretation.textContent += ' Ada skor yang sama. Urutan mengikuti biaya terendah lalu kode kegiatan.';
        }
    }
    bars.replaceChildren();
    for (const [position, row] of ranked.entries()) {
        const entry = document.createElement('details');
        const label = document.createElement('summary');
        const score = document.createElement('b');
        score.textContent = number.format(row.score);
        label.append((position + 1) + '. ' + row.name, score);
        label.style.setProperty('--score', row.score + '%');
        const formula = document.createElement('p');
        const products = ['nature','culture','quiet'].map(key => parameters[key] + '×' + row[key]);
        formula.textContent = 'Rp' + number.format(row.price) + ' · ' + row.minutes + ' menit. Alam, budaya, ketenangan → 100 × (' +
            products.join(' + ') + ') / ' + row.maximum + ' ≈ ' + number.format(row.score) + '.';
        entry.append(label, formula);
        entry.open = position === 0;
        bars.append(entry);
    }
    document.querySelector('#exclusions').textContent = excluded.length ? 'Tersaring · ' +
        excluded.map(row => row.name + ' (' + row.reasons.join(' dan ') + ')').join(', ') + '.' : 'Semua kegiatan memenuhi batas.';
    const comparison = document.querySelector('#comparison');
    comparison.textContent = previous ? 'Sebelumnya · ' + (previous.ranked[0]?.points ? previous.ranked[0].name : 'tidak ada pilihan yang cocok') +
        ' dengan anggaran Rp' + number.format(previous.parameters.budget) + ', ' + previous.parameters.minutes +
        ' menit dan bobot ' + ['nature','culture','quiet'].map(key => previous.parameters[key]).join(' / ') + '.' : '';
    current = { ...data, previousParameters: previous?.parameters };
    previous = data;
    results.hidden = false;
}

form.addEventListener('input', invalidate);
form.addEventListener('reset', () => {
    previous = null;
    queueMicrotask(invalidate);
});
form.addEventListener('submit', async event => {
    event.preventDefault();
    invalidate();
    const parameters = new FormData(form);
    if (['nature', 'culture', 'quiet'].every(name => Number(parameters.get(name)) === 0)) {
        error.textContent = 'Beri bobot lebih dari nol pada sedikitnya satu preferensi.';
        return;
    }
    const sample = document.querySelector('#static-attractions');
    if (sample) {
        const values = Object.fromEntries([...parameters].map(([key, value]) => [key, Number(value)]));
        render(rankAttractions(JSON.parse(sample.textContent), values));
        return;
    }

    const request = new AbortController();
    pending = request;
    submit.disabled = true;
    submit.textContent = 'Menghitung…';
    try {
        const url = new URL(form.action);
        url.search = new URLSearchParams(parameters);
        const response = await fetch(url, { headers: { Accept: 'application/json' }, signal: request.signal });
        const data = await response.json();
        if (request.signal.aborted) return;
        if (response.ok) render(data);
        else error.textContent = Object.values(data.errors ?? {}).flat()[0] || 'Periksa parameter dan coba kembali.';
    } catch {
        if (!request.signal.aborted) error.textContent = 'Perhitungan gagal. Periksa koneksi ke server lokal dan coba lagi.';
    } finally {
        if (request === pending) {
            submit.disabled = false;
            submit.textContent = 'Hitung rekomendasi';
        }
    }
});

function download(name, content, type) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([content], { type }));
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
document.querySelector('#export-result').addEventListener('click', () => {
    download('simulasi-lembah-puspa.json', JSON.stringify(current, null, 2), 'application/json');
});
document.querySelector('#export-csv').addEventListener('click', () => {
    const rows = [['jenis_data','kode','kegiatan','biaya','menit','alam','budaya','ketenangan','anggaran','waktu','bobot_alam','bobot_budaya','bobot_ketenangan','skor','tersaring']];
    const p = current.parameters;
    for (const row of [...current.ranked, ...current.excluded]) {
        rows.push(['simulasi',row.id,row.name,row.price,row.minutes,row.nature,row.culture,row.quiet,p.budget,p.minutes,p.nature,p.culture,p.quiet,row.score ?? '',row.reasons?.join(' dan ') ?? '']);
    }
    const csv = rows.map(row => row.map(cell => '"' + String(cell).replaceAll('"', '""') + '"').join(',')).join('\r\n');
    download('simulasi-lembah-puspa.csv', '\uFEFF' + csv, 'text/csv;charset=utf-8');
});
