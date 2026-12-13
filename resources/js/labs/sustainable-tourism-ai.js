import { sum, pct, bars, round, table } from '../lab-tools.js';
const zones = [
    ['Air terjun', 1400, 10, 0.22, 0.8],
    ['Teras sawah', 1800, 12, 0.31, 0.55],
    ['Pasar desa', 640, 4, 0.29, 0.35],
    ['Hutan bambu', 1800, 18, 0.18, 0.95],
];
export default {
    ref: ['PBB · SDG 12', 'https://sdgs.un.org/goals/goal12'],
    fields: {
        visitors: ['Permintaan per hari', 1400, 0, 20000],
        cycles: ['Rotasi per hari', 3, 1, 10],
        closure: ['Area ditutup (%)', 15, 0, 100],
        quota: ['Kuota harian', 1600, 0, 20000],
        waste: ['Sampah kg/orang', 0.35, 0, 5, 0.05],
        limit: ['Kapasitas sampah (kg)', 390, 0, 50000],
        spend: ['Belanja lokal (Rp)', 65000, 0, 5000000],
        residents: ['Dukungan warga (%)', 65, 0, 100],
    },
    tasks: [
        'Bandingkan permintaan harian dengan daya dukung empat zona. Lokasi mana yang perlu pembatasan terlebih dahulu?',
        'Bandingkan belanja lokal, dukungan warga dan timbulan sampah. Perhatikan konflik antarindikator.',
        'Hubungkan belanja lokal dengan SDG 8, pengurangan sampah dengan SDG 12 dan perlindungan habitat dengan SDG 15.',
        'Ubah jumlah rotasi dan proporsi penutupan area. Periksa perubahan kapasitas fisik.',
        'Bandingkan timbulan sampah dengan kemampuan pengolahan. Cari kuota yang mencegah kelebihan beban.',
        'Periksa risiko relatif tiap zona. Kerentanan lingkungan dan tekanan pengunjung bersama-sama menentukan prioritas.',
        'Kendalikan arus masuk menggunakan kuota. Bandingkan kelebihan per zona dengan kapasitas total.',
        'Bandingkan rekomendasi batas kunjungan dengan kuota saat ini. Tinjau asumsi pembagian arus.',
        'Ubah belanja dan dukungan warga secara terpisah. Apakah dampak ekonomi sejalan dengan penerimaan sosial?',
        'Simulasikan lonjakan akhir pekan dengan 2.000 permintaan. Kurangi kuota dan periksa sisa risiko.',
        'Tetapkan indikator mana yang memerlukan pemantauan oleh warga, petugas dan pengelola lingkungan.',
        'Ekspor skenario beserta asumsi. Jelaskan mengapa daya dukung perlu divalidasi di lapangan.',
    ],
    presets: {
        3: { spend: 80000 },
        4: { closure: 35 },
        5: { limit: 320 },
        6: { visitors: 1650 },
        7: { quota: 1000 },
        8: { quota: 1350 },
        9: { residents: 40 },
        10: { visitors: 2000 },
    },
    method: 'Kapasitas = lantai(luas m² × fraksi terbuka / kebutuhan m² per orang) × rotasi. Arus dibagi menurut proporsi tetap, dibulatkan kumulatif agar jumlah terjaga. Risiko relatif = kerentanan × arus/kapasitas. Kuota saran memakai batas zona terketat dan batas limbah. Dukungan warga merupakan asumsi masukan. Belanja kotor tidak mengukur laba atau kesejahteraan. Kaitan SDG bersifat ilustratif.',
    run(p) {
        const total = Math.min(p.visitors, p.quota);
        let used = 0,
            fraction = 0;
        const rows = zones.map(([name, area, space, share, vulnerability]) => {
            const capacity = Math.floor((area * (100 - p.closure)) / (100 * space)) * p.cycles;
            fraction += share;
            const arrivals = Math.round(fraction * total) - used;
            used += arrivals;
            const risk = capacity ? round((vulnerability * arrivals) / capacity) : arrivals ? 'Tutup' : 0;
            return [name, capacity, arrivals, Math.max(0, arrivals - capacity), risk, round(arrivals * p.waste)];
        });
        const ceiling = Math.floor(
            Math.min(...rows.map((r, i) => r[1] / zones[i][3]), p.waste ? p.limit / p.waste : Infinity),
        );
        const waste = round(total * p.waste),
            excess = sum(rows.map((r) => r[3]));
        return {
            metrics: {
                'Masuk / hari': total,
                'Kapasitas fisik': sum(rows.map((r) => r[1])),
                'Kelebihan zona': excess,
                'Batas saran': ceiling,
            },
            figure:
                table(['Zona', 'Kapasitas', 'Arus', 'Lebih', 'Risiko', 'Kg'], rows) +
                bars([
                    ['Sampah (kg)', waste],
                    ['Pengolahan (kg)', p.limit],
                ]),
            insight:
                (total > ceiling
                    ? 'Kurangi arus hingga ' + ceiling + ' orang atau tinjau pembagian zona.'
                    : 'Arus berada dalam batas skenario. Periksa variasi per jam.') +
                ' ' +
                (p.residents < 50
                    ? 'Dukungan warga di bawah separuh. Prioritaskan dialog.'
                    : 'Konfirmasikan dukungan warga melalui konsultasi.'),
            extra: table(
                ['Dimensi', 'Indikator', 'Nilai'],
                [
                    ['Ekonomi · SDG 8', 'Belanja lokal', 'Rp' + (p.spend * total).toLocaleString('id')],
                    ['Sosial', 'Dukungan', p.residents + '%'],
                    ['Lingkungan · SDG 12', 'Sampah berlebih', round(Math.max(0, waste - p.limit)) + ' kg'],
                    ['Habitat · SDG 15', 'Area ditutup', p.closure + '%'],
                ],
            ),
            columns: ['Zona', 'Kapasitas', 'Arus', 'Kelebihan', 'Risiko', 'Sampah kg'],
            rows,
            data: { zones, ceiling, waste, localSpend: total * p.spend },
        };
    },
};
