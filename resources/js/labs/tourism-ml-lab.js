import { series, mean, sum, dot, random, round, pct, bars, table } from '../lab-tools.js';
import { arrivals, cluster, metrics } from '../learning.js';

function tree(data, depth, rng) {
    const score = mean(data.map((r) => r.y));
    if (!depth || score === 0 || score === 1 || data.length < 4) return () => score;
    let best;
    for (let j = 0; j < data[0].x.length - 1; j++) {
        if (rng && rng() < 0.3) continue;
        const values = [...new Set(data.map((r) => r.x[j]))].sort((a, b) => a - b);
        for (let i = 1; i < values.length; i++) {
            const threshold = (values[i] + values[i - 1]) / 2;
            const groups = [data.filter((r) => r.x[j] < threshold), data.filter((r) => r.x[j] >= threshold)];
            const loss = sum(
                groups.map((group) => {
                    const rate = mean(group.map((r) => r.y));
                    return group.length * rate * (1 - rate);
                }),
            );
            if (!best || loss < best.loss) best = { j, threshold, groups, loss };
        }
    }
    if (!best) return () => score;
    const branches = best.groups.map((g) => tree(g, depth - 1, rng));
    return (x) => branches[Number(x[best.j] >= best.threshold)](x);
}
const methods = [
    'Logistik',
    'K-NN',
    'Pohon keputusan',
    'Random forest',
    'SVM linear',
    'Semi-terawasi',
    'Regresi linear',
    'K-means',
    'Bandit ε-greedy',
];
function classify(train, model, k) {
    const rng = random(),
        vote = (fn) => (x) => Number(fn(x) >= 0.5);
    const nearest = (data) =>
        vote((x) =>
            mean(
                data
                    .map((r) => [sum(r.x.map((v, i) => (v - x[i]) ** 2)), r.y])
                    .sort((a, b) => a[0] - b[0])
                    .slice(0, k)
                    .map((pair) => pair[1]),
            ),
        );
    if (model === 1) return nearest(train);
    if (model === 2) return vote(tree(train, 4));
    if (model === 3) {
        const forest = series(17, () =>
            tree(
                train.map(() => train[Math.floor(rng() * train.length)]),
                4,
                rng,
            ),
        );
        return vote((x) => mean(forest.map((predict) => predict(x))));
    }
    const labeled = train.slice(0, Math.floor(train.length / 2));
    const pseudo = nearest(labeled);
    const data =
        model === 5 ? labeled.concat(train.slice(labeled.length).map((r) => ({ x: r.x, y: pseudo(r.x) }))) : train;
    let w = train[0].x.map(() => 0);
    for (let epoch = 0; epoch < 180; epoch++) {
        const errors = data.map((r) => {
            const z = dot(w, r.x),
                y = 2 * r.y - 1;
            return model === 4 ? (y * z < 1 ? -y : 0) : 1 / (1 + Math.exp(-z)) - r.y;
        });
        w = w.map((v, j) => v - 0.35 * (mean(errors.map((e, i) => e * data[i].x[j])) + 0.003 * v));
    }
    return (x) => Number(dot(x, w) >= 0);
}
export default {
    ref: ['scikit-learn · Supervised learning', 'https://scikit-learn.org/stable/supervised_learning.html'],
    fields: {
        model: ['Metode', 0, methods],
        train: ['Bulan latih', 54, 30, 64],
        k: ['K tetangga', 3, 1, 11],
        threshold: ['Ambang ramai', 140, 95, 180],
        features: ['Fitur', 1, ['Waktu', 'Waktu dan musim']],
    },
    tasks: [
        'Gunakan catatan bulanan untuk memutuskan kapan perlu petugas tambahan. Amati jumlah bulan ramai yang luput.',
        'Regresi linear meminimalkan galat kuadrat. Bandingkan tren garis lurus dengan pola musiman pada data uji.',
        'Pilih pengklasifikasi. Label ramai berarti jumlah kunjungan mencapai ambang yang ditetapkan.',
        'K-means mengelompokkan jumlah pengunjung tanpa label. Bandingkan pusat kelompok rendah dan tinggi.',
        'Hanya separuh awal data latih yang berlabel. K-NN memberi label sementara sebelum regresi logistik dilatih. Bandingkan dengan label lengkap.',
        'Agen memilih promosi alam atau budaya. Dengan peluang 10% ia bereksplorasi. Amati imbalan setelah beberapa putaran.',
        'Tambahkan sinus dan kosinus bulan untuk mewakili musim. Bandingkan F1 pada periode yang sama.',
        'Sisihkan bulan terakhir untuk pengujian. Pilih model pada data validasi dan jangan menyesuaikan parameter setelah melihat data uji.',
        'Uji keputusan penambahan petugas menggunakan random forest. Bandingkan risiko kekurangan staf dan kelebihan staf.',
        'Jelaskan mengapa tingkat ketepatan bisa tinggi meski semua bulan ramai terlewat. Periksa recall dan jumlah positif.',
    ],
    presets: {
        2: { model: 6 },
        3: { model: 0 },
        4: { model: 7 },
        5: { model: 5 },
        6: { model: 8 },
        7: { model: 0 },
        8: { model: 2 },
        9: { model: 3 },
    },
    method: '72 bulan simulasi. Waktu = indeks / 72. Opsi musim menambah sin dan cos periode 12. Logistik dan SVM memakai 180 langkah gradien dengan penalti L2. Pohon Gini sedalam 4, hutan 17 sampel bootstrap dengan pengacakan fitur. F1 = 2TP / (2TP + FP + FN). Perbandingan klasifikasi memakai enam bulan validasi di akhir data latih. K-means memakai dua pusat. Bandit satu keadaan memakai peluang respons 0,35 dan 0,60 serta benih 2027. Sampel kecil tidak mendukung generalisasi.',
    run(p) {
        const data = arrivals.map((v, i) => ({
            month: i + 1,
            v,
            x: [i / 72, ...(p.features ? [Math.sin((i * Math.PI) / 6), Math.cos((i * Math.PI) / 6)] : []), 1],
            y: Number(v >= p.threshold),
        }));
        const train = data.slice(0, p.train),
            test = data.slice(p.train);
        if (p.model === 8) {
            const rng = random(),
                counts = [0, 0],
                wins = [0, 0];
            const rows = series(p.train, (i) => {
                const a =
                    rng() < 0.1
                        ? Number(rng() < 0.5)
                        : Number(wins[1] / (counts[1] || 1) > wins[0] / (counts[0] || 1));
                const reward = Number(rng() < [0.35, 0.6][a]);
                counts[a]++;
                wins[a] += reward;
                return [i + 1, ['Alam', 'Budaya'][a], reward, sum(wins)];
            });
            return {
                metrics: { Putaran: p.train, Respons: sum(wins), Rasio: pct(sum(wins) / p.train) },
                columns: ['Putaran', 'Aksi', 'Imbalan', 'Total'],
                rows,
                figure: bars([
                    ['Alam', counts[0]],
                    ['Budaya', counts[1]],
                ]),
                insight:
                    'Batang menunjukkan jumlah pemilihan. Eksploitasi terlalu awal dapat mempertahankan pilihan yang kurang baik.',
            };
        }
        if (p.model === 7) {
            const { centers, labels } = cluster(
                train.map((r) => [r.v]),
                2,
            );
            return {
                metrics: { 'Pusat rendah': round(centers[0][0]), 'Pusat tinggi': round(centers[1][0]) },
                figure: bars(centers.map((c, i) => ['Kelompok ' + (i + 1), labels.filter((v) => v === i).length])),
                insight:
                    'Batang menunjukkan jumlah bulan dalam setiap kelompok. Jarak hanya menggunakan kunjungan, sehingga urutan waktu hilang.',
                columns: ['Bulan', 'Kunjungan', 'Kelompok'],
                rows: train.map((r, i) => [r.month, r.v, labels[i] + 1]),
            };
        }
        if (p.model === 6) {
            const x = mean(train.map((r) => r.month)),
                y = mean(train.map((r) => r.v));
            const slope =
                sum(train.map((r) => (r.month - x) * (r.v - y))) / sum(train.map((r) => (r.month - x) ** 2));
            const pred = test.map((r) => y + slope * (r.month - x));
            return {
                metrics: metrics(
                    test.map((r) => r.v),
                    pred,
                ),
                figure: bars(test.slice(0, 8).map((r, i) => ['Galat bln ' + r.month, r.v - pred[i]])),
                insight:
                    'Tren ' +
                    round(slope) +
                    ' kunjungan per bulan. Panjang batang menyatakan besar galat. Regresi ini hanya memakai waktu.',
                columns: ['Bulan', 'Aktual', 'Prediksi'],
                rows: test.map((r, i) => [r.month, r.v, round(pred[i])]),
                data,
            };
        }
        function evaluate(fit, hold, model) {
            const predict = classify(fit, model, p.k),
                matrix = [
                    [0, 0],
                    [0, 0],
                ];
            const rows = hold.map((r) => {
                const y = predict(r.x);
                matrix[r.y][y]++;
                return [r.month, r.v, r.y, y];
            });
            const [[tn, fp], [fn, tp]] = matrix;
            return {
                rows,
                matrix,
                accuracy: (tn + tp) / rows.length,
                recall: tp / (tp + fn || 1),
                f1: (2 * tp) / (2 * tp + fp + fn || 1),
                fn,
            };
        }
        const result = evaluate(train, test, p.model);
        const comparison = methods
            .slice(0, 6)
            .map((m, i) => [m, pct(evaluate(train.slice(0, -6), train.slice(-6), i).accuracy)]);
        return {
            metrics: {
                'Akurasi uji': pct(result.accuracy),
                Recall: pct(result.recall),
                F1: round(result.f1, 3),
                'Bulan uji': test.length,
            },
            figure: table(
                ['Aktual ↓', 'Prediksi sepi', 'Prediksi ramai'],
                result.matrix.map((row, i) => [i ? 'Ramai' : 'Sepi', ...row]),
            ),
            insight:
                methods[p.model] +
                ' melewatkan ' +
                result.fn +
                ' bulan ramai. Recall dan F1 bernilai 0 jika penyebut nol.',
            extra: table(['Model', 'Akurasi validasi'], comparison),
            columns: ['Bulan', 'Kunjungan', 'Aktual', 'Prediksi'],
            rows: result.rows,
            data: { data, comparison },
        };
    },
};
