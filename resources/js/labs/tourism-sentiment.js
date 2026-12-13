import { reviews, tokenize } from '../language.js';
import { sum, mean, pct, series, bars, table } from '../lab-tools.js';
import { network } from '../neural.js';

const positive = 'indah bersih ramah nyaman cepat baik bagus murah'.split(' ');
const negative = 'kotor kasar mahal lambat panjang buruk licin rusak'.split(' ');
const classes = ['Negatif', 'Netral', 'Positif'];
const corpus = [
    'toilet kotor',
    'petugas kasar',
    'harga mahal',
    'antrean panjang',
    'pelayanan lambat',
    'jalan rusak',
    'toilet buruk',
    'jalan licin',
    'ada toilet',
    'petugas loket',
    'harga tiket',
    'jalan desa',
    'loket ada',
    'pelayanan tiket',
    'toilet desa',
    'antrean loket',
    'toilet bersih',
    'petugas ramah',
    'tiket murah',
    'jalan nyaman',
    'pelayanan cepat',
    'pemandangan indah',
    'layanan baik',
    'pemandangan bagus',
].map((text, i) => ({ text, y: Math.floor(i / 8) }));
const holdout = [
    ['tiket mahal', 0],
    ['jalan buruk', 0],
    ['petugas lambat', 0],
    ['ada loket', 1],
    ['tiket desa', 1],
    ['petugas tiket', 1],
    ['jalan bersih', 2],
    ['petugas baik', 2],
    ['pelayanan ramah', 2],
];
const aspects = ['Akses', 'Layanan', 'Kebersihan', 'Atraksi'];
const patterns = [
    /jalan|akses/,
    /petugas|pelayanan|tiket|antrean/,
    /toilet|kebersihan|bersih|kotor/,
    /indah|pemandangan|terjun|kebun/,
];
function models() {
    const vocab = [...new Set(corpus.flatMap((r) => tokenize(r.text)))];
    const vector = (text) => {
        const words = tokenize(text);
        return vocab.map((w) => words.filter((t) => w === t).length);
    };
    const train = corpus.map((r) => ({ ...r, x: vector(r.text) }));
    const frequencies = classes.map((_, i) => {
        const data = train.filter((r) => r.y === i),
            total = sum(data.map((r) => sum(r.x)));
        return vocab.map((w, j) => Math.log((1 + sum(data.map((r) => r.x[j]))) / (vocab.length + total)));
    });
    const networks = classes.map((_, i) => {
        const model = network(vocab.length, 8);
        const pairs = train.map((r) => ({ x: r.x, y: Number(r.y === i) }));
        model.fit(pairs, pairs, { epochs: 65, rate: 0.025 });
        return model;
    });
    return (text) => {
        const x = vector(text),
            words = tokenize(text);
        const polarity = sum(
            words.map(
                (w, i) =>
                    (Number(positive.includes(w)) - Number(negative.includes(w))) *
                    (words[i - 1] === 'tidak' ? -1 : 1),
            ),
        );
        const best = (scores) => (!sum(x) || new Set(scores).size === 1 ? 1 : scores.indexOf(Math.max(...scores)));
        return [
            Math.sign(polarity) + 1,
            best(frequencies.map((row) => sum(row.map((v, i) => v * x[i])))),
            best(networks.map((model) => model.predict(x))),
        ];
    };
}
const names = ['Leksikon', 'Naive Bayes', 'Jaringan saraf'];
export default {
    ref: ['scikit-learn · Naive Bayes', 'https://scikit-learn.org/stable/modules/naive_bayes.html'],
    fields: {
        text: ['Ulasan · satu per baris', reviews.join('\n'), 'text'],
        model: ['Metode', 0, names],
        aspect: ['Aspek', 0, ['Semua', ...aspects]],
    },
    tasks: [
        'Baca distribusi opini pada contoh ulasan. Apakah hasilnya sejalan dengan pembacaan Anda?',
        'Bandingkan kalimat berisi pengalaman dan penilaian. Ubah “bersih” menjadi “tidak bersih”.',
        'Tambahkan beberapa ulasan serupa dan amati arah perubahan distribusi. Pertimbangkan bias ulasan sukarela.',
        'Periksa satu komentar campuran. Kapan label tunggal menghilangkan informasi penting?',
        'Uji aturan leksikon pada negasi dan kata bermakna ganda. Bandingkan dengan klasifikasi manual.',
        'Naive Bayes memakai jumlah kemunculan istilah dari contoh berlabel. Uji padanan kata yang belum dikenali.',
        'Bandingkan jaringan dua lapisan tersembunyi dengan leksikon pada teks yang sama.',
        'Pilih satu aspek. Klausa dipisah pada kata “tetapi” sebelum klasifikasi per aspek.',
        'Bandingkan ketepatan tiga metode pada sembilan kalimat acuan terpisah. Periksa prediksi per baris.',
        'Telusuri keluhan pada jalur menuju air terjun. Bandingkan klasifikasi aspek akses dan seluruh ulasan.',
        'Tentukan satu prioritas perbaikan berdasarkan jumlah keluhan. Periksa kembali kalimat yang mendasarinya.',
        'Mengapa sembilan contoh uji belum cukup untuk menilai kualitas pemantauan pengalaman wisatawan?',
    ],
    presets: {
        5: { model: 0 },
        6: { model: 1 },
        7: { model: 2 },
        8: { aspect: 2 },
        9: { aspect: 0 },
        10: { aspect: 1 },
        11: { aspect: 0 },
    },
    method: 'Leksikon menjumlahkan polaritas ±1 dan membalik setelah “tidak”. Naive Bayes multinomial memakai pemulusan tambah satu. Tiga jaringan 8×8 satu-lawan-semua memakai MSE dan 65 epoch. Keduanya dilatih pada 24 kalimat simulasi seimbang. Akurasi = benar / 9 pada contoh acuan terpisah, bukan ulasan masukan. Aspek memakai pola kata, dapat tumpang tindih dan tidak menangani ironi.',
    run(p) {
        const docs = p.text.split('\n').filter((t) => t.trim());
        if (!docs.length || docs.length > 100) throw Error('Gunakan 1–100 ulasan.');
        const predict = models(),
            scores = holdout.map(([text, y]) => [text, y, ...predict(text)]);
        const clauses = docs
            .flatMap((t) => t.split(/\btetapi\b|[.,!]/i))
            .map((t) => t.trim())
            .filter(Boolean);
        const groups = patterns.map((pattern) => clauses.filter((t) => pattern.test(t.toLowerCase())));
        const selected = p.aspect ? groups[p.aspect - 1] : docs;
        const rows = selected.map((t) => [t, ...predict(t).map((y) => classes[y])]);
        const counts = classes.map((c) => rows.filter((r) => r[1 + p.model] === c).length);
        const issues = groups
            .map((group, i) => [aspects[i], group.filter((t) => predict(t)[p.model] === 0).length])
            .sort((a, b) => b[1] - a[1]);
        return {
            metrics: Object.fromEntries(classes.map((c, i) => [c, counts[i]])),
            note:
                p.text === reviews.join('\n')
                    ? 'Simulasi · Ulasan Lembah Puspa'
                    : 'Ulasan pengguna · Evaluasi acuan simulasi',
            figure:
                bars(issues) +
                table(
                    ['Metode', 'Akurasi acuan'],
                    names.map((name, i) => [name, pct(mean(scores.map((row) => Number(row[1] === row[i + 2]))))]),
                ),
            insight:
                'Batang menunjukkan jumlah klausa negatif pada seluruh teks per aspek. ' +
                (issues[0][1]
                    ? 'Tinjau ' + issues[0][0].toLowerCase() + ' terlebih dahulu.'
                    : 'Tidak ada keluhan yang terdeteksi.') +
                (!rows.length ? ' Tidak ada klausa cocok.' : ''),
            columns: ['Teks', ...names],
            rows,
            data: { corpus, scores, classes, issues },
        };
    },
};
