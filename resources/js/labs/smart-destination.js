import { mean, pct, series, table } from '../lab-tools.js';

const dimensions = ['Koneksi', 'Keterampilan', 'Layanan', 'Integrasi', 'Tata kelola'];
const actions = [
    'Periksa area tanpa sinyal bersama operator.',
    'Latih petugas menangani tiket digital dan manual.',
    'Uji informasi akses bersama pengunjung.',
    'Satukan kode atraksi pada tiket dan laporan.',
    'Tetapkan penanggung jawab dan masa simpan data.',
];
function radar(scores, target) {
    const points = (values) =>
        values
            .map((v, i) => {
                const angle = (i * Math.PI * 2) / 5;
                return [260 + v * 1.05 * Math.sin(angle), 146 - v * 1.05 * Math.cos(angle)].join(',');
            })
            .join(' ');
    const outline = (values, stroke, fill = 'none') =>
        '<polygon points="' + points(values) + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2"/>';
    return (
        '<figure><svg viewBox="-55 0 630 294" role="img" aria-label="Kesiapan lima dimensi">' +
        [20, 40, 60, 80, 100].map((v) => outline(Array(5).fill(v), '#dee6ec')).join('') +
        outline(scores, '#008779', '#00877935') +
        outline(Array(5).fill(target), '#d85b14') +
        points(Array(5).fill(136))
            .split(' ')
            .map((point, i) => {
                const [x, y] = point.split(',');
                return (
                    '<text x="' +
                    x +
                    '" y="' +
                    (+y + 7) +
                    '" text-anchor="' +
                    ([2, 1].includes(i) ? 'start' : [3, 4].includes(i) ? 'end' : 'middle') +
                    '">' +
                    dimensions[i] +
                    ' ' +
                    scores[i] +
                    '</text>'
                );
            })
            .join('') +
        '</svg><figcaption>Hijau · kondisi saat ini　 Jingga · target ' +
        target +
        ' dari 100</figcaption></figure>'
    );
}
export default {
    ref: ['ITU · U4SSC', 'https://u4ssc.itu.int/u4ssc-kpi/'],
    fields: {
        ...Object.fromEntries(dimensions.map((name, i) => ['d' + i, [name + ' (0–5)', [4, 2, 3, 2, 3][i], 0, 5]])),
        target: ['Target (%)', 80, 0, 100],
        sensors: ['Sensor terpasang', 20, 1, 5000],
        online: ['Aktif (%)', 85, 0, 100],
    },
    tasks: [
        'Bandingkan kesiapan digital Lembah Puspa dengan target. Nilai 0 berarti belum tersedia, 3 berarti digunakan rutin dan 5 berarti terukur serta terus diperbaiki.',
        'Transformasi melibatkan manusia dan proses. Naikkan keterampilan satu tingkat. Seberapa besar perubahan skor total?',
        'Bandingkan pencatatan terpisah (integrasi 1) dengan inventaris terpadu (4). Catat perubahan kesenjangan.',
        'Informasi perlu cepat sampai ke pengguna. Uji apakah koneksi terbaik dapat menutup kelemahan layanan pada grafik radar.',
        'Pengelola mengirim inventaris ke agen dan menerima umpan balik wisatawan. Uji dampak integrasi rendah pada alur ini.',
        'Naikkan target menjadi 90. Tentukan dua dimensi yang perlu dibiayai terlebih dahulu berdasarkan selisihnya.',
        'Bandingkan layanan informasi satu arah (1) dengan layanan yang merespons keluhan (4). Amati kesiapan pengalaman digital.',
        'Sensor melaporkan kepadatan setiap lima menit. Turunkan persentase aktif dan ukur kehilangan laporan harian.',
        'Rekomendasi otomatis membutuhkan data terhubung dan tata kelola. Temukan dimensi terlemah sebelum memasang model.',
        'Susun usulan perbaikan untuk dua dimensi terbawah, jalankan kembali dan periksa apakah target sudah tercapai di setiap dimensi.',
    ],
    presets: {
        3: { d3: 1 },
        4: { d0: 5, d2: 2 },
        5: { d3: 1 },
        6: { target: 90 },
        7: { d2: 1 },
        8: { online: 70 },
        9: { d4: 1 },
        10: { d1: 4, d3: 4 },
    },
    method: 'Rubrik latihan mandiri. Skor = 20 × rerata lima nilai berbobot sama. Kesenjangan = maksimum dari 0 dan target dikurangi skor dimensi. Sensor aktif dibulatkan ke bawah, masing-masing mengirim 288 laporan per hari. Rubrik ini tidak dikalibrasi sebagai indeks resmi U4SSC.',
    run(p, step) {
        const scores = series(5, (i) => 20 * p['d' + i]);
        const rows = scores.map((v, i) => [dimensions[i], v, Math.max(0, p.target - v), actions[i]]);
        const weakest = [...rows].sort((a, b) => b[2] - a[2] || a[1] - b[1])[0];
        const active = Math.floor((p.sensors * p.online) / 100);
        const score = mean(scores);
        const metrics = {
            Kesiapan: score + ' / 100',
            'Dimensi tercapai': rows.filter((r) => !r[2]).length + ' dari 5',
            'Sensor aktif': active + ' / ' + p.sensors,
            'Laporan per hari': active * 288,
        };
        const insight =
            (weakest[2]
                ? weakest[0] + ' tertinggal ' + weakest[2] + ' poin. ' + weakest[3]
                : 'Semua dimensi mencapai target. Periksa ulang bukti pelaksanaan.') +
            ' Potensi kehilangan ' +
            (p.sensors - active) * 288 +
            ' laporan per hari.';
        const figure =
            step === 8
                ? table(
                      ['Perangkat', 'Laporan per jam', 'Ketersediaan'],
                      [[active, active * 12, pct(active / p.sensors)]],
                  )
                : radar(scores, p.target);
        return { metrics, figure, insight, columns: ['Dimensi', 'Skor', 'Selisih', 'Tindakan'], rows };
    },
};
