import { arrivals, metrics } from '../learning.js';
import { network, windows, encode } from '../neural.js';
import { series, sum, mean, dot, round, table, lines } from '../lab-tools.js';

const methods = [
    'Rerata bergerak',
    'Pemulusan eksponensial',
    'ARIMA(1,1,0)',
    'SARIMA(1,1,0)(0,1,0)₁₂',
    'K-NN',
    'LSTM + jaringan padat',
];
function predict(history, method, p) {
    if (method === 0) return mean(history.slice(-p.window));
    if (method === 1) return history.reduce((level, x) => p.alpha * x + (1 - p.alpha) * level);
    if (method === 2 || method === 3) {
        const season = method === 3;
        const y = season ? history.slice(12).map((v, i) => v - history[i]) : history;
        const d = y.slice(1).map((v, i) => v - y[i]);
        const lag = d.slice(0, -1);
        const coefficient = dot(lag, d.slice(1)) / (dot(lag, lag) || 1);
        return y.at(-1) + coefficient * d.at(-1) + (season ? history.at(-12) : 0);
    }
    const examples = windows(history, method === 4 ? 0 : 3);
    const x = encode(
        history.slice(-6).map((v) => (v - 130) / 100),
        method === 4 ? 0 : 3,
    );
    if (method === 4) {
        const distance = (r) => sum(r.x.map((value, j) => (value - x[j]) ** 2));
        return (
            130 +
            100 *
                mean(
                    examples
                        .sort((a, b) => distance(a) - distance(b))
                        .slice(0, 3)
                        .map((r) => r.y),
                )
        );
    }
    const model = network(x.length, 5);
    model.fit(examples, examples, { epochs: 18, rate: 0.02 });
    return 130 + 100 * model.predict(x);
}
export default {
    ref: ['Forecasting Principles and Practice', 'https://otexts.com/fpp3/'],
    fields: {
        model: ['Model utama', 3, methods],
        window: ['Jendela rerata', 4, 1, 12],
        alpha: ['Alfa pemulusan', 0.4, 0.05, 1, 0.05],
        horizon: ['Bulan uji', 12, 6, 18],
        capacity: ['Kapasitas bulanan', 170, 0, 500],
    },
    tasks: [
        'Gunakan 72 bulan kunjungan simulasi untuk merencanakan kapasitas bulan ke-73. Mulai dengan model musiman.',
        'Bedakan kunjungan terealisasi dengan permintaan yang mungkin terhambat kapasitas. Ubah kapasitas rencana.',
        'Cuaca dan harga belum masuk model. Periksa bulan ketika ramalan paling meleset dan usulkan variabel tambahan.',
        'Bandingkan bulan yang sama antarperiode. Pola musiman berulang setiap dua belas bulan.',
        'Bandingkan rerata bergerak, pemulusan, ARIMA dan SARIMA pada jendela evaluasi yang sama.',
        'K-NN mencari tiga riwayat enam bulan paling mirip. Periksa kelemahannya ketika tren meningkat.',
        'LSTM dengan gerbang tetap merangkum enam bulan. Lapisan padat dilatih ulang pada setiap titik ramalan.',
        'Ubah panjang periode uji. Apakah model dengan MAE terendah juga memberi RMSE terendah?',
        'Baca ramalan bulan ke-73 beserta rentang galat historis. Bandingkan dengan kapasitas.',
        'Gunakan batas atas rentang untuk menguji kebutuhan staf tambahan. Ubah kapasitas dan bandingkan selisih.',
        'Ekspor hasil. Nyatakan horizon satu langkah, periode uji dan ketidakpastian sebelum menggunakan angka ramalan.',
    ],
    presets: { 5: { model: 2 }, 6: { model: 4 }, 7: { model: 5 }, 8: { model: 3 } },
    method: 'Kunjungan simulasi = pembulatan 100 + 0,8t + 29 sin(πt/6) + derau seragam ±10, benih 2027. Uji maju satu bulan dengan riwayat aktual. AR(1) tanpa konstanta diestimasi kuadrat terkecil pada selisih pertama, setelah selisih musiman untuk SARIMA. LSTM memakai gerbang tetap dan regresi jaringan 18 epoch. MAE = rerata |galat|, RMSE = akar rerata galat², MAPE = rerata |galat/aktual|. Rentang ±persentil 90 galat absolut bersifat deskriptif dan tidak menjamin cakupan.',
    run(p) {
        const start = arrivals.length - p.horizon,
            actual = arrivals.slice(start);
        const forecasts = methods.map((_, m) =>
            series(p.horizon + 1, (i) => predict(arrivals.slice(0, start + i), m, p)),
        );
        const comparison = forecasts.map((pred, i) => [methods[i], ...Object.values(metrics(actual, pred))]);
        const pred = forecasts[p.model],
            next = pred.at(-1),
            errors = actual.map((v, i) => Math.abs(v - pred[i])).sort((a, b) => a - b);
        const margin = errors[Math.ceil(0.9 * errors.length) - 1],
            high = Math.ceil(next + margin);
        const rows = series(p.horizon + 1, (i) => [
            start + i + 1,
            actual[i] ?? '',
            ...forecasts.map((values) => round(values[i])),
        ]);
        return {
            metrics: {
                'Bulan 73': Math.round(next),
                'Rentang acuan': Math.max(0, Math.floor(next - margin)) + '–' + high,
                'MAE uji': comparison[p.model][1],
            },
            figure:
                lines(
                    ['Aktual simulasi', methods[p.model]],
                    [actual.concat(null), pred],
                    'Bulan ' + (start + 1) + '–73',
                ) + table(['Metode', 'MAE', 'RMSE', 'MAPE'], comparison),
            insight:
                'Dengan kapasitas ' +
                p.capacity +
                ', skenario batas atas ' +
                (high > p.capacity
                    ? 'memerlukan ' + (high - p.capacity) + ' tempat tambahan.'
                    : 'masih menyisakan ' + (p.capacity - high) + ' tempat.') +
                ' Evaluasi ulang setelah data baru tersedia.',
            columns: ['Bulan', 'Aktual', ...methods],
            rows,
            data: { arrivals, comparison },
        };
    },
};
