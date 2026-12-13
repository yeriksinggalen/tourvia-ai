import { series, mean, sum, pct, round, table, bars } from '../lab-tools.js';
const cases = series(24, (i) => ({
    id: i + 1,
    group: i < 12 ? 'A' : 'B',
    quality: 40 + (i % 12) * 5,
    visibility: (i < 12 ? 65 : 20) + ((i * 7) % 35),
    eligible: i % 12 >= 5,
}));
const controls = [
    ['privacy', 'Minimasi data', 'Pengelola data', 'Hapus atribut yang tidak diperlukan dan tetapkan masa simpan.'],
    ['transparency', 'Alasan keputusan', 'Pemilik model', 'Jelaskan kriteria kepada setiap mitra.'],
    ['access', 'Akses terbatas', 'Pengelola sistem', 'Tinjau hak akses dan catatan penggunaan.'],
    ['appeal', 'Saluran keberatan', 'Layanan mitra', 'Sediakan peninjauan oleh petugas.'],
    ['review', 'Audit berkala', 'Komite evaluasi', 'Periksa hasil per kelompok secara berkala.'],
];
export default {
    ref: ['NIST · AI RMF', 'https://www.nist.gov/itl/ai-risk-management-framework'],
    fields: {
        weight: ['Bobot popularitas (%)', 40, 0, 100],
        threshold: ['Ambang promosi', 65, 0, 100],
        caseId: ['Nomor mitra', 17, 1, 24],
        ...Object.fromEntries(
            controls.map(([key, label], i) => [key, [label, i % 2, ['Belum diuji', 'Ada bukti']]]),
        ),
    },
    tasks: [
        'Audit pemilihan mitra promosi. Periksa apakah dua kelompok dengan mutu sama memperoleh peluang yang sebanding.',
        'Periksa keputusan per mitra dan tetapkan siapa yang berwenang mengoreksi hasil.',
        'Nilai kebutuhan penyimpanan data kelompok untuk audit. Tandai bukti minimasi hanya jika skenario mendukungnya.',
        'Turunkan bobot popularitas. Amati selisih tingkat terpilih dan kesempatan bagi mitra yang memenuhi kriteria mutu.',
        'Pilih nomor mitra dan baca kontribusi mutu serta popularitas relatif terhadap skor rata-rata.',
        'Periksa apakah alasan keputusan tersedia dan dapat dikaitkan dengan pemilik model.',
        'Tinjau bukti pembatasan akses data. Periksa tindakan yang terdaftar jika bukti belum ada.',
        'Uji mekanisme koreksi oleh manusia melalui kontrol saluran keberatan. Diskusikan kasus di sekitar ambang.',
        'Bandingkan risiko tersisa dan penanggung jawab. Tentukan prioritas sebelum penerapan.',
        'Gunakan register untuk merancang pelatihan pengelola data, petugas layanan dan pemilik model.',
        'Catat data tambahan yang dibutuhkan untuk menguji keadilan di luar dua kelompok simulasi.',
        'Simulasikan perubahan prioritas popularitas. Apakah mekanisme pengawasan perlu disesuaikan?',
        'Ekspor laporan JSON atau cetak hasil audit. Bedakan bukti prosedural, dampak kelompok dan keputusan manusia.',
    ],
    presets: {
        3: { privacy: 1 },
        4: { weight: 10 },
        5: { caseId: 22 },
        6: { transparency: 0 },
        7: { access: 0 },
        8: { appeal: 0 },
        9: { review: 1 },
        12: { weight: 70 },
    },
    method: '24 mitra sintetis, dua kelompok dengan mutu identik berpasangan. Skor = (1 − w) × mutu + w × popularitas. Acuan kelayakan = mutu ≥ 65. Selisih seleksi dan true positive rate dihitung A dikurangi B. Kontribusi aditif linear memakai bobot × (fitur − rerata). Kontrol berupa pernyataan pengguna. Selisih nol tidak membuktikan keadilan dan latihan ini tidak menyatakan kepatuhan hukum.',
    run(p) {
        const w = p.weight / 100;
        const data = cases.map((c) => {
            const score = (c.quality * (100 - p.weight) + c.visibility * p.weight) / 100;
            return { ...c, score, selected: score >= p.threshold };
        });
        const rates = ['A', 'B'].map((group) => {
            const partners = data.filter((d) => d.group === group),
                eligible = partners.filter((d) => d.eligible);
            return [
                group,
                partners.filter((d) => d.selected).length,
                mean(partners.map((d) => Number(d.selected))),
                mean(eligible.map((d) => Number(d.selected))),
            ];
        });
        const gap = rates[0][2] - rates[1][2],
            tpr = rates[0][3] - rates[1][3];
        const current = data[p.caseId - 1],
            baseline = mean(data.map((d) => d.score));
        const contributions = [
            ['Mutu', (1 - w) * (current.quality - mean(data.map((d) => d.quality)))],
            ['Popularitas', w * (current.visibility - mean(data.map((d) => d.visibility)))],
        ];
        const risks = controls.filter(([key]) => !p[key]).map(([, label, owner, action]) => [label, owner, action]);
        if (gap || tpr)
            risks.unshift([
                'Kesenjangan',
                'Pemilik model',
                'Uji ulang tanpa popularitas dan periksa kasus yang terlewat.',
            ]);
        return {
            metrics: {
                'Selisih seleksi': round(gap * 100, 1) + ' pp',
                'Selisih TPR': round(tpr * 100, 1) + ' pp',
                'Bukti kontrol': controls.filter(([key]) => p[key]).length + ' / 5',
                'Risiko terbuka': risks.length,
            },
            figure:
                table(
                    ['Kelompok', 'Terpilih', 'Tingkat seleksi', 'TPR'],
                    rates.map(([g, n, r, t]) => [g, n + ' / 12', pct(r), pct(t)]),
                ) +
                '<h3>Kontribusi terhadap rata-rata · Mitra ' +
                current.id +
                '</h3>' +
                bars(contributions),
            insight:
                'Skor rata-rata ' +
                round(baseline) +
                ' menjadi ' +
                current.score +
                ' untuk mitra ini. ' +
                (current.selected ? 'Mitra terpilih.' : 'Mitra belum terpilih.') +
                ' Batang menunjukkan besar kontribusi, tanda angka menunjukkan arah. Selisih dalam poin persentase (pp).',
            extra:
                '<h3>Register risiko</h3>' +
                risks
                    .map(([risk, owner, action]) => '<p><b>' + risk + ' · ' + owner + '</b> — ' + action + '</p>')
                    .join(''),
            columns: ['ID', 'Kelompok', 'Mutu', 'Popularitas', 'Skor', 'Layak', 'Terpilih'],
            rows: data.map((d) =>
                Object.values({
                    id: d.id,
                    group: d.group,
                    quality: d.quality,
                    visibility: d.visibility,
                    score: d.score,
                    eligible: d.eligible,
                    selected: d.selected,
                }),
            ),
            data: { rates, risks, baseline, contributions },
        };
    },
};
