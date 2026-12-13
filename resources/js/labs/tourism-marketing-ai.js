import { sum, mean, round, pct, table, bars, cosine } from '../lab-tools.js';
import { cluster } from '../learning.js';
import catalog from '../../lembah-puspa.json' with { type: 'json' };

const campaigns = [
    ['Video alam', 12000, 870, 235, 24, 480000, 5, 1],
    ['Cerita perajin', 6800, 710, 280, 33, 390000, 1, 5],
    ['Tur desa', 8200, 710, 290, 21, 520000, 3, 4],
    ['Jalur hutan', 11500, 940, 215, 16, 600000, 5, 0],
    ['Pasar lokal', 5800, 460, 180, 18, 240000, 0, 5],
    ['Kebun', 4850, 516, 210, 23, 330000, 4, 1],
];
export default {
    ref: ['scikit-learn · Clustering', 'https://scikit-learn.org/stable/modules/clustering.html'],
    fields: {
        selected: ['Kampanye', 0, campaigns.map((row) => row[0])],
        groups: ['Jumlah segmen', 2, 2, 4],
        nature: ['Minat alam', 4, 0, 5],
        culture: ['Minat budaya', 2, 0, 5],
        budget: ['Dana simulasi (Rp)', 500000, 0, 50000000],
        query: ['Pertanyaan untuk asisten', 'Berapa biaya tiket?', 'text'],
    },
    tasks: [
        'Bandingkan efektivitas kampanye promosi Lembah Puspa berdasarkan interaksi dan pemesanan.',
        'Bedakan jangkauan pesan dari tindakan berikutnya. Periksa perubahan rasio saat kampanye diganti.',
        'Ubah minat calon wisatawan. Amati bagaimana tawaran kegiatan disesuaikan dengan profil.',
        'Bandingkan interaksi per tayangan dan klik per tayangan untuk setiap kampanye.',
        'Kelompokkan kampanye berdasarkan minat sasaran dan perilaku audiens. Periksa rata-rata karakteristik tiap kelompok.',
        'Gunakan skor kesesuaian untuk memilih pesan. Uji profil budaya dan bandingkan dengan profil alam.',
        'Coba pertanyaan tentang harga, durasi atau informasi yang tidak ada dalam katalog. Periksa jawaban asisten.',
        'Baca draf promosi berbasis templat. Verifikasi biaya dan durasi sebelum mempertimbangkan publikasi.',
        'Naikkan anggaran. Uji seberapa kuat asumsi biaya per pemesanan tetap ketika skala berubah.',
        'Pilih kampanye dengan biaya per pemesanan rendah. Bandingkan minat sasarannya dengan calon wisatawan.',
        'Rangkum trade-off antara interaksi dan konversi. Tentukan pengujian pesan berikutnya.',
    ],
    presets: {
        2: { selected: 1 },
        4: { selected: 3 },
        5: { groups: 3 },
        9: { budget: 1000000 },
        10: { selected: 4 },
        6: { nature: 1, culture: 5 },
        7: { query: 'Berapa lama kegiatannya?' },
    },
    method: 'Enam kampanye simulasi. K-means menggunakan minat alam dan budaya dibagi 5, interaksi/tayangan dan pesanan/klik. Segmentasi di tingkat kampanye, tanpa profil individu. Pesanan skenario = dana × pesanan/biaya. Kecocokan memakai kosinus, draf memakai templat serta asisten berbasis aturan. Asumsi biaya konstan mengabaikan kejenuhan dan tidak mengukur pengaruh kausal.',
    run(p) {
        if (!p.nature && !p.culture) throw Error('Tentukan minimal satu minat.');
        const { labels, centers } = cluster(
            campaigns.map(([, views, likes, clicks, sales, , n, c]) => [
                n / 5,
                c / 5,
                likes / views,
                sales / clicks,
            ]),
            p.groups,
        );
        const rows = campaigns.map(([name, v, l, c, s, b], i) => [
            name,
            labels[i] + 1,
            pct(l / v),
            pct(c / v),
            pct(s / c),
            round(b / s),
            v,
            l,
            c,
            s,
            b,
        ]);
        const [name, views, likes, clicks, sales, cost] = campaigns[p.selected];
        const offers = catalog.attractions
            .map((a) => ({ ...a, fit: cosine([p.nature, p.culture], [a.nature, a.culture]) }))
            .sort((a, b) => b.fit - a.fit);
        const best = offers[0],
            amount = 'Rp' + best.price.toLocaleString('id');
        const reply = /harga|biaya|tiket/i.test(p.query)
            ? 'Harga per orang ' + amount + '.'
            : /durasi|lama|menit/i.test(p.query)
              ? 'Durasi ' + best.minutes + ' menit.'
              : 'Katalog hanya memuat harga dan durasi. Silakan tanyakan kepada pengelola.';
        const action = campaigns.slice().sort((a, b) => a[5] / a[4] - b[5] / b[4])[0][0];
        return {
            metrics: {
                Interaksi: pct(likes / views),
                'Konversi klik': pct(sales / clicks),
                'Pesanan skenario': Math.floor((p.budget * sales) / cost),
            },
            figure:
                table(
                    ['Kampanye', 'Grup', 'Interaksi', 'Klik', 'Konversi', 'Rp/pesanan'],
                    rows.map((r) => r.slice(0, 6)),
                ) +
                '<h3>Draf promosi · ' +
                best.id +
                '</h3><p>Jelajahi ' +
                best.name +
                ' di Lembah Puspa selama ' +
                best.minutes +
                ' menit dengan tiket ' +
                amount +
                ' per orang.</p><p><b>Asisten katalog · </b>' +
                reply +
                '</p>',
            insight:
                name +
                ' masuk segmen ' +
                (labels[p.selected] + 1) +
                '. Biaya per pesanan terendah ada pada ' +
                action +
                '. Uji pesan pada kelompok yang sebanding sebelum mengalihkan dana.',
            extra: table(
                ['Segmen', 'Alam', 'Budaya', 'Interaksi', 'Konversi'],
                centers.map((center, i) => [i + 1, ...center.map((v) => pct(v))]),
            ),
            columns: [
                'Kampanye',
                'Grup',
                'Interaksi',
                'Klik',
                'Konversi',
                'Rp/pesanan',
                'Tayangan',
                'Interaksi total',
                'Jumlah klik',
                'Pesanan',
                'Biaya',
            ],
            rows,
            data: { campaigns, centers, offers, reply },
        };
    },
};
