import { bars, escape, round, cosine, table } from '../lab-tools.js';
import { cluster } from '../learning.js';
import { reviews, tokenize } from '../language.js';

const ignore = new Set('dan di ke yang dari untuk dengan ini itu saya sangat saat tetapi ada'.split(' '));
const lemma = {
    pelayanan: 'layan',
    melayani: 'layan',
    perjalanan: 'jalan',
    berjalan: 'jalan',
    kebersihan: 'bersih',
    berwisata: 'wisata',
    wisatawan: 'wisata',
    pemandangan: 'pandang',
    makanan: 'makan',
};
export default {
    ref: ['Stanford · Speech and Language Processing', 'https://web.stanford.edu/~jurafsky/slp3/'],
    fields: {
        text: ['Ulasan · satu baris per dokumen', reviews.join('\n'), 'text'],
        normalize: ['Normalisasi', 1, ['Bentuk asli', 'Lema kamus', 'Stemming sederhana']],
        stop: ['Kata umum', 1, ['Sertakan', 'Buang']],
        gram: ['Panjang frasa', 1, 1, 3],
        topics: ['Topik', 2, 2, 5],
    },
    tasks: [
        'Bandingkan istilah yang menonjol dalam ulasan Lembah Puspa. Satu baris menjadi satu dokumen.',
        'Ubah satu kata dan jalankan ulang. Telusuri bagaimana teks menjadi vektor angka melalui proses tokenisasi.',
        'Tambahkan kalimat berulang. Periksa bagaimana sumber yang terlalu dominan mengubah frekuensi.',
        'Bandingkan bentuk asli, pemotongan afiks dan lema berbasis kamus. Periksa kata yang kehilangan makna.',
        'Ubah panjang frasa menjadi dua. Apakah “tidak bersih” masih dapat dibedakan dari “bersih”?',
        'Bandingkan frekuensi mentah dengan bobot TF-IDF. Kata yang ada di banyak dokumen menerima bobot IDF lebih rendah.',
        'Periksa kata yang sering muncul di dekat istilah teratas. Vektor konteks menghitung tetangga hingga dua posisi.',
        'Periksa kelompok topik dan nama atraksi yang ditemukan dari kamus. Ubah jumlah kelompok dan bandingkan.',
        'Tentukan keluhan yang layak ditelusuri dari tiga kata utama setiap kelompok. Baca ulang dokumen sumber.',
        'Bandingkan hasil dua pengaturan. Jelaskan kehilangan informasi akibat penghapusan kata umum dan keterbatasan kamus lokal.',
    ],
    presets: { 5: { gram: 2 }, 6: { gram: 1 } },
    method: 'Teks diubah ke huruf kecil dan dipisahkan menurut huruf Unicode. Stemming memakai pemotongan afiks terbatas. Vektor TF-IDF memakai frekuensi × [1 + ln((1+N)/(1+df))]. K-means memakai 250 istilah teratas, maksimal 100 dokumen. Kemiripan kosinus dihitung pada vektor ko-kemunculan lokal, bukan model bahasa pralatih. Nama dikenali melalui kecocokan frasa persis.',
    run(p, step) {
        const docs = p.text
            .split('\n')
            .map((s) => s.trim())
            .filter(Boolean);
        if (docs.length < 2 || docs.length > 100) throw Error('Gunakan 2–100 baris ulasan.');
        const terms = docs.map((doc) => {
            const words = tokenize(doc)
                .filter((w) => !p.stop || !ignore.has(w))
                .map((w) =>
                    p.normalize === 1
                        ? Object.hasOwn(lemma, w)
                            ? lemma[w]
                            : w
                        : p.normalize === 2
                          ? w.replace(/^(ber|meng|mem|pen)(?=.{4})/, '').replace(/(?<=.{4})(an|kan)$/, '')
                          : w,
                );
            return words.slice(p.gram - 1).map((_, i) => words.slice(i, i + p.gram).join(' '));
        });
        const counts = new Map();
        for (const token of terms.flat()) counts.set(token, (counts.get(token) || 0) + 1);
        const vocab = [...counts.keys()].sort((a, b) => counts.get(b) - counts.get(a)).slice(0, 250);
        if (!vocab.length) throw Error('Gunakan frasa lebih pendek atau tambahkan ulasan.');
        const matrix = terms.map((words) => vocab.map((t) => words.filter((w) => w === t).length));
        const idf = vocab.map((_, i) => 1 + Math.log((docs.length + 1) / (matrix.filter((r) => r[i]).length + 1)));
        const vectors = matrix.map((row) => row.map((v, i) => v * idf[i]));
        const { centers, labels } = cluster(vectors, Math.min(p.topics, docs.length));
        const topics = centers.map((center, i) => [
            'Topik ' + (i + 1),
            labels.filter((k) => k === i).length,
            vocab
                .map((w, j) => [w, center[j]])
                .filter((r) => r[1])
                .sort((a, b) => b[1] - a[1])
                .slice(0, 3)
                .map((r) => r[0])
                .join(', '),
        ]);
        const entities = docs.map((d) =>
            [
                'Lembah Puspa',
                'Air Terjun Pelangi',
                'Sanggar Tenun',
                'Pasar Desa',
                'Kebun Anggrek',
                'Teras Sawah Puspa',
                'Jelajah Hutan Bambu',
            ].filter((e) => d.toLowerCase().includes(e.toLowerCase())),
        );
        const contexts = vocab.map(() => vocab.map(() => 0));
        terms.forEach((words) =>
            words.forEach((w, i) => {
                const index = vocab.indexOf(w);
                if (index < 0) return;
                for (let j = Math.max(0, i - 2); j <= Math.min(words.length - 1, i + 2); j++) {
                    const neighbor = vocab.indexOf(words[j]);
                    if (j !== i && neighbor >= 0) contexts[index][neighbor]++;
                }
            }),
        );
        const rows = vocab.map((word, i) => [
            word,
            counts.get(word),
            round(idf[i]),
            round(vectors[0][i]),
            round(cosine(contexts[0], contexts[i]), 3),
        ]);
        const cloud = rows
            .slice(0, 18)
            .map(
                ([word, count]) =>
                    '<span style="color:var(--accent);font-size:' +
                    (12 + (16 * count) / rows[0][1]) +
                    'px">' +
                    escape(word) +
                    '</span>',
            )
            .join('　');
        return {
            metrics: { Dokumen: docs.length, 'Frasa unik': counts.size, 'Entitas cocok': entities.flat().length },
            note: p.text === reviews.join('\n') ? 'Ulasan simulasi' : 'Teks pengguna',
            figure: cloud + table(['Kelompok', 'Dokumen', 'Istilah dominan'], topics),
            insight:
                'Istilah terbanyak “' +
                vocab[0] +
                '” muncul ' +
                rows[0][1] +
                ' kali. Kolom kosinus membandingkan konteks setiap istilah dengannya. Nama terdeteksi: ' +
                ([...new Set(entities.flat())].join(', ') || 'tidak ada') +
                '.',
            extra:
                step === 7
                    ? bars(
                          rows.slice(1, 7).map((r) => [r[0], r[4]]),
                          1,
                      )
                    : table(
                          ['Istilah', 'Frekuensi', 'IDF', 'TF-IDF dok. 1'],
                          rows.slice(0, 4).map((r) => r.slice(0, 4)),
                      ),
            columns: ['Istilah', 'Frekuensi', 'IDF', 'TF-IDF dok. 1', 'Kosinus'],
            rows,
            data: { docs, terms, vectors, labels: labels.map((v) => v + 1), entities },
        };
    },
};
