import { bars, pct, round, table } from '../lab-tools.js';
import { readSheet, parseRows } from '../spreadsheet.js';
import catalog from '../../lembah-puspa.json' with { type: 'json' };

const sample =
    'id,atraksi,kunjungan\n01,LP01,34\n02,LP02,45\n02,LP02,45\n03,LP03,\n04,LP05,41\n05,LP04,53\n06,LP06,400\n07,LP01,38';
export default {
    ref: ['W3C · Data tabular', 'https://www.w3.org/TR/tabular-data-model/'],
    fields: {
        source: ['Data CSV · id unik, kode atraksi, jumlah kunjungan', sample, 'text'],
        upload: ['Impor CSV atau XLSX · tiga kolom seperti contoh, mengganti teks', '.csv,.xlsx', 'file'],
        missing: ['Kunjungan kosong', 0, ['Isi median', 'Buang baris']],
        outliers: ['Pencilan', 0, ['Pertahankan', 'Batasi pada pagar IQR']],
        version: ['Versi keluaran', 1, ['v1 · Asli', 'v2 · Bersih dan terintegrasi']],
    },
    tasks: [
        'Periksa log kunjungan. Satu ID mewakili satu catatan. Bandingkan jumlah catatan sumber dan hasil pembersihan.',
        'Ubah satu jumlah kunjungan. Baca kembali totalnya dan jelaskan keputusan apa yang masih membutuhkan konteks.',
        'Gunakan berkas contoh atau ketik catatan loket. Berkas diproses di perangkat ini. Gunakan hanya data tanpa identitas pribadi.',
        'ID dan kode adalah kategori, jumlah kunjungan adalah bilangan cacah. Masukkan nilai negatif dan periksa penandanya.',
        'Bandingkan volume baris dan variasi sumber. Latihan dibatasi 1.000 catatan agar dapat diproses di ponsel.',
        'Telusuri alur v1 → pemeriksaan → pembersihan → penggabungan katalog → v2. Ubah versi untuk membandingkan.',
        'Gabungkan catatan dengan katalog LP01–LP06. Coba kode LP99 dan perhatikan catatan yang tidak dapat dipasangkan.',
        'Bandingkan pengisian median dan penghapusan baris. Nilai skala 0–1 menggunakan rentang data bersih.',
        'Aktifkan pembatasan pencilan. Periksa dampaknya pada total dan simpan parameter serta data asli dalam berkas JSON.',
        'Ekspor dua versi tabel. Jelaskan mengapa pencilan kunjungan saat festival perlu dikonfirmasi sebelum diubah.',
    ],
    presets: { 4: { version: 0 }, 6: { version: 0 }, 7: { version: 1 }, 8: { version: 1 }, 9: { outliers: 1 } },
    method: 'Format kolom berurutan dengan satu baris judul. XLSX memakai lembar sheet1 tanpa evaluasi rumus. Baris pertama dengan kode dan ID sah serta kunjungan valid atau kosong dipertahankan per ID. Median dan kuartil diinterpolasi pada (n−1)p dari nilai valid unik berdasarkan ID. Pagar = Q1 − 1,5 IQR dan Q3 + 1,5 IQR. Kualitas awal = proporsi baris lengkap, dikenali, unik dan bernilai sah. Pencilan tetap bisa sah.',
    async run(p) {
        const [header, ...raw] = p.upload ? await readSheet(p.upload) : parseRows(p.source);
        if (!header || header.length !== 3 || !raw.length || raw.length > 1000 || raw.some((r) => r.length !== 3))
            throw Error('Gunakan tiga kolom, satu baris judul dan 1–1.000 catatan.');
        const seen = new Set(),
            keys = new Map(catalog.attractions.map((a) => [a.id, a.name]));
        const profile = raw.map(([id, key, value]) => {
            const status = !id
                ? 'Tanpa ID'
                : !keys.has(key)
                  ? 'Kode asing'
                  : value !== '' && (!/^\d+$/.test(value) || Number(value) > 1e9)
                    ? 'Tidak valid'
                    : seen.has(id)
                      ? 'Duplikat'
                      : value === ''
                        ? 'Kosong'
                        : 'Valid';
            if (['Valid', 'Kosong'].includes(status)) seen.add(id);
            return [id, key, value, status];
        });
        const values = profile
            .filter((r) => r[3] === 'Valid')
            .map((r) => Number(r[2]))
            .sort((a, b) => a - b);
        if (!values.length) throw Error('Perlu satu kunjungan valid untuk kode LP01 sampai LP06.');
        function quantile(q) {
            const index = (values.length - 1) * q,
                a = Math.floor(index);
            return values[a] + (values[Math.ceil(index)] - values[a]) * (index - a);
        }
        const spread = 1.5 * (quantile(0.75) - quantile(0.25)),
            low = Math.max(0, Math.ceil(quantile(0.25) - spread)),
            high = Math.floor(quantile(0.75) + spread);
        const cleaned = [];
        let outliers = 0;
        for (const row of profile) {
            const [id, key, value, status] = row;
            if (status !== 'Valid' && (status !== 'Kosong' || p.missing)) continue;
            const count = value === '' ? Math.round(quantile(0.5)) : Number(value);
            if (count < low || count > high) {
                outliers++;
                row[3] = 'Pencilan';
            }
            cleaned.push([id, key, keys.get(key), p.outliers ? Math.min(high, Math.max(low, count)) : count]);
        }
        const counts = cleaned.map((r) => r[3]),
            min = Math.min(...counts),
            max = Math.max(...counts);
        cleaned.forEach((r) => r.push(round((r[3] - min) / (max - min || 1), 4)));
        const problems = ['Duplikat', 'Kosong', 'Pencilan', 'Kode asing', 'Tidak valid', 'Tanpa ID'].map((s) => [
            s,
            profile.filter((r) => r[3] === s).length,
        ]);
        const columns = p.version
            ? ['ID', 'Kode', 'Atraksi', 'Kunjungan', 'Skala']
            : ['ID', 'Kode', 'Kunjungan', 'Status'];
        const rows = p.version ? cleaned : profile;
        return {
            note:
                p.upload || p.source !== sample
                    ? 'Data masukan pengguna · Profil v1 dan hasil v2'
                    : 'Log simulasi · Profil v1 dan hasil v2',
            metrics: {
                'Baris v1 → v2': raw.length + ' → ' + cleaned.length,
                'Kualitas v1': pct(values.length / raw.length),
                'Total v2': counts.reduce((a, b) => a + b, 0),
            },
            figure: bars(problems) + table(columns, rows.slice(0, 8)),
            insight:
                'Median ' +
                quantile(0.5) +
                '. Ada ' +
                outliers +
                ' nilai di luar rentang bilangan bulat ' +
                low +
                '–' +
                high +
                '. Periksa sumber sebelum menggunakan tabel v' +
                (p.version + 1) +
                '.',
            columns,
            rows,
            data: { header, raw, profile },
        };
    },
};
