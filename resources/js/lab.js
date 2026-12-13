import '../css/lab.css';
import { escape, table, download } from './lab-tools.js';
const modules = import.meta.glob('./labs/*.js');
const byId = (id) => document.getElementById(id);
const slug = document.querySelector('[data-application]').dataset.application;
const links = [...document.querySelectorAll('#lab-menu a')];
const form = byId('parameters');
let active,
    output,
    revision = 0;
const key = 'tourvia.completed.' + slug;
let completed = new Set();
try {
    const stored = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(stored)) completed = new Set(stored.filter((i) => Number.isInteger(i) && links[i]));
} catch {}
function progress() {
    byId('lab-progress').textContent = completed.size + ' dari ' + links.length + ' subbab selesai';
    document.querySelector('.lab-index progress').value = completed.size;
    links.forEach((link, i) => link.classList.toggle('done', completed.has(i)));
    byId('completed').textContent = completed.has(active) ? 'Batalkan selesai' : 'Tandai selesai';
    byId('completed').setAttribute('aria-pressed', completed.has(active));
}
byId('completed').onclick = () => {
    if (completed.has(active)) completed.delete(active);
    else completed.add(active);
    progress();
    try {
        localStorage.setItem(key, JSON.stringify([...completed]));
    } catch {
        byId('lab-progress').textContent += ' · Hanya sesi ini';
    }
};

function field(key, [label, value, options, max, step = 1]) {
    const id = 'control-' + key;
    let input;
    if (Array.isArray(options)) {
        input =
            '<select id="' +
            id +
            '">' +
            options
                .map(
                    (item, i) =>
                        '<option value="' +
                        i +
                        '" ' +
                        (i === value ? 'selected' : '') +
                        '>' +
                        escape(item) +
                        '</option>',
                )
                .join('') +
            '</select>';
    } else if (options === 'text') {
        input = '<textarea id="' + id + '" maxlength="30000" rows="4" required>' + escape(value) + '</textarea>';
    } else if (options === 'file') {
        input = '<input id="' + id + '" type="file" accept="' + value + '">';
    } else {
        input =
            '<input id="' +
            id +
            '" type="number" required value="' +
            value +
            '" min="' +
            options +
            '" max="' +
            max +
            '" step="' +
            step +
            '">';
    }
    return (
        '<label class="' + (typeof options === 'string' ? 'wide' : '') + '">' + escape(label) + input + '</label>'
    );
}
function invalidate() {
    revision++;
    output = null;
    byId('exports').hidden = true;
    byId('result').replaceChildren();
    byId('tables').replaceChildren();
    byId('lab-message').textContent = 'Jalankan analisis untuk memperbarui hasil.';
}
function message(error) {
    byId('lab-message').textContent = error.message || 'Data tidak dapat diproses.';
}
async function start({ default: lab }) {
    if (lab.tasks.length !== links.length) throw Error('Daftar latihan tidak lengkap.');
    byId('method').textContent = lab.method;
    byId('reference').href = lab.ref[1];
    byId('reference').textContent = lab.ref[0] + ' ↗';
    async function analyze() {
        invalidate();
        const run = revision;
        byId('lab-message').textContent = 'Memproses data…';
        try {
            const config = {},
                parameters = {};
            for (const [key, [label, , type]] of Object.entries(lab.fields)) {
                const input = byId('control-' + key);
                config[key] =
                    type === 'file' ? input.files[0] : type === 'text' ? input.value : Number(input.value);
                parameters[label] = Array.isArray(type)
                    ? type[config[key]]
                    : type === 'file'
                      ? config[key]?.name
                      : config[key];
            }
            const result = await lab.run(config, active + 1);
            if (revision !== run) return;
            const { metrics, figure, insight, columns, rows, data, note, extra } = result;
            const report = {
                slug,
                version: 1,
                section: links[active].hash.slice(1),
                parameters,
                metrics,
                insight,
                columns,
                rows,
                data,
                note,
                method: lab.method,
                reference: lab.ref,
            };
            const json = JSON.stringify(
                report,
                (key, value) => {
                    if (typeof value === 'number' && !Number.isFinite(value))
                        throw Error('Periksa kembali nilai masukan.');
                    return value;
                },
                2,
            );
            byId('result').innerHTML =
                '<div class="chapter">' +
                escape(note || 'Hasil perhitungan · Data simulasi') +
                '</div><div class="indicators">' +
                Object.entries(metrics)
                    .map(([name, value]) => '<div>' + escape(name) + '<b>' + escape(value) + '</b></div>')
                    .join('') +
                '</div>' +
                figure +
                '<p class="insight">' +
                escape(insight) +
                '</p>' +
                (extra || '');
            lab.interact?.(byId('result'), (key, value) => {
                byId('control-' + key).value = value;
                analyze();
            });
            byId('tables').innerHTML =
                table(columns, rows) +
                (data
                    ? '<details><summary>Data masukan</summary><pre>' +
                      escape(JSON.stringify(data, null, 2)) +
                      '</pre></details>'
                    : '');
            byId('lab-message').textContent = '';
            output = { json, matrix: [columns, ...rows], file: slug + '-' + report.section };
            byId('exports').hidden = false;
        } catch (error) {
            if (revision === run) message(error);
        }
    }
    function lesson(focus) {
        active = Math.max(
            0,
            links.findIndex((a) => a.hash === location.hash),
        );
        links.forEach((a, i) =>
            i === active ? a.setAttribute('aria-current', 'step') : a.removeAttribute('aria-current'),
        );
        progress();
        const link = links[active];
        byId('lesson-id').textContent = 'Subbab ' + link.hash.slice(1) + ' · Lembah Puspa';
        byId('lesson-title').textContent = link.querySelector('span').textContent;
        byId('task').textContent = lab.tasks[active];
        byId('back').disabled = active === 0;
        byId('forward').disabled = active === links.length - 1;
        for (const [key, value] of Object.entries(lab.presets?.[active + 1] || {}))
            byId('control-' + key).value = value;
        if (innerWidth < 900) byId('lab-menu').open = false;
        if (focus) {
            byId('lesson-title').focus({ preventScroll: true });
            byId('experiment').scrollIntoView({ block: 'start' });
        }
        if (form.checkValidity()) analyze();
        else invalidate();
    }
    byId('inputs').innerHTML = Object.entries(lab.fields)
        .map(([k, v]) => field(k, v))
        .join('');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        await analyze();
        if (output && byId('result').getBoundingClientRect().bottom > innerHeight)
            byId('result').scrollIntoView({ block: 'start' });
    });
    form.addEventListener('input', invalidate);
    form.addEventListener('reset', () => {
        invalidate();
        // Native reset restores defaults after dispatching this event.
        setTimeout(() => lesson(false), 0);
    });
    window.addEventListener('hashchange', () => lesson(true));
    links.forEach((link) =>
        link.addEventListener('click', () => {
            if (link.hash === location.hash) lesson(true);
        }),
    );
    byId('back').onclick = () => (location.hash = links[active - 1].hash);
    byId('forward').onclick = () => (location.hash = links[active + 1].hash);
    byId('json').onclick = () => download(output.file + '.json', output.json, 'application/json');
    byId('csv').onclick = () => {
        const cell = (value) => {
            const raw = String(value);
            const safe = typeof value === 'string' && /^[\s]*[=+@-]/.test(raw) ? "'" + raw : raw;
            return '"' + safe.replaceAll('"', '""') + '"';
        };
        download(
            output.file + '.csv',
            '\uFEFF' + output.matrix.map((row) => row.map(cell).join(',')).join('\r\n'),
            'text/csv;charset=utf-8',
        );
    };
    byId('print').onclick = () => window.print();
    lesson(Boolean(location.hash));
}
modules['./labs/' + slug + '.js']()
    .then(start)
    .catch(() => {
        message(Error('Praktikum belum dapat dimuat. Periksa koneksi lalu muat ulang halaman.'));
    });
