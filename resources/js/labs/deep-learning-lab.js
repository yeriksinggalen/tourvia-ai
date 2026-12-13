import { arrivals, metrics } from '../learning.js';
import { encode, network, windows } from '../neural.js';
import { lines, round, table } from '../lab-tools.js';

const modes = ['Jaringan padat', 'CNN 1D', 'RNN', 'LSTM', 'Self-attention'];
export default {
    ref: ['Dive into Deep Learning', 'https://d2l.ai/'],
    fields: {
        mode: ['Ekstraktor', 0, modes],
        activation: ['Aktivasi', 0, ['Tanh', 'ReLU']],
        epochs: ['Epoch', 50, 1, 200],
        rate: ['Laju belajar', 0.03, 0.001, 0.08, 0.001],
        width: ['Neuron per lapisan', 6, 2, 12],
        loss: ['Fungsi kerugian', 0, ['MSE', 'MAE']],
    },
    tasks: [
        'Latih jaringan kecil untuk memperkirakan jumlah pengunjung satu bulan ke depan dari enam bulan terakhir.',
        'Bandingkan prediksi dengan nilai aktual. Data dipusatkan di 130 dan dibagi 100 sebelum masuk ke jaringan.',
        'Ubah jumlah neuron. Berapa banyak parameter baru yang perlu dilatih pada dua lapisan tersembunyi?',
        'Ganti tanh dengan ReLU dan bandingkan MSE dengan MAE. Gunakan laju belajar lebih kecil jika kurva berosilasi.',
        'Konvolusi satu dimensi merangkum perubahan lokal tiga bulan. Bandingkan galatnya dengan jaringan padat.',
        'RNN memperbarui keadaan tersembunyi setiap bulan. Amati apakah ringkasan terakhir cukup untuk menerangkan lonjakan.',
        'LSTM memperbarui memori melalui gerbang masukan, keluaran, dan pelupaan. Bandingkan dengan RNN sederhana.',
        'Self-attention menggabungkan nilai berdasarkan kedekatan dengan kueri bulan terakhir. Ini satu operasi penyusun Transformer.',
        'Catat bulan dengan galat terbesar. Periksa apakah menambah epoch menurunkan kerugian validasi.',
        'Pilih arsitektur berdasarkan data validasi. Simpan kurva dan jelaskan mengapa evaluasi akhir membutuhkan periode terpisah.',
    ],
    presets: { 3: { mode: 0 }, 5: { mode: 1 }, 6: { mode: 2 }, 7: { mode: 3 }, 8: { mode: 4 }, 9: { mode: 0 } },
    method: 'Bulan 7–54 untuk latihan dan 55–72 untuk validasi satu langkah dengan riwayat aktual. Transformasi awal memakai bobot tetap, termasuk filter CNN, RNN, gerbang LSTM dan perhatian skalar. Dua lapisan padat dan keluaran linear dilatih dengan backpropagation dan SGD berurutan, gradien dibatasi ±2. Kurva memakai skala transformasi. MSE = rerata kuadrat galat, MAE = rerata nilai absolut galat. Benih 2027.',
    run(p) {
        const rows = windows(arrivals, p.mode),
            train = rows.slice(0, 48),
            validation = rows.slice(48);
        const model = network(train[0].x.length, p.width, p.activation);
        const history = model.fit(train, validation, p);
        const forecast = validation.map((r) => 130 + 100 * model.predict(r.x));
        const stats = metrics(arrivals.slice(54), forecast);
        const best = Math.min(...history.map((row) => row[1]));
        return {
            metrics: {
                'Bobot dan bias': model.size,
                'MAE validasi': stats.MAE,
                'RMSE validasi': stats.RMSE,
                'Epoch terbaik': history.findIndex((r) => r[1] === best) + 1,
            },
            figure:
                table(
                    ['Masukan', 'Lapisan 1', 'Lapisan 2', 'Keluaran'],
                    [
                        [
                            modes[p.mode] + ' · ' + train[0].x.length,
                            p.width + ' neuron',
                            p.width + ' neuron',
                            '1 nilai',
                        ],
                    ],
                ) +
                lines(
                    ['Latih', 'Validasi'],
                    [0, 1].map((i) => history.map((r) => r[i])),
                    'Epoch 1–' + p.epochs,
                ),
            insight:
                'Kerugian validasi minimum ' +
                round(best, 5) +
                '. Galat di atas memakai model epoch terakhir. Perbedaan kurva yang melebar dapat menandakan model terlalu mengikuti data latih.',
            columns: ['Bulan', 'Kunjungan', 'Prediksi', 'Galat'],
            rows: forecast.map((v, i) => [55 + i, arrivals[54 + i], round(v), round(arrivals[54 + i] - v)]),
            data: {
                arrivals,
                history,
                sample: encode(
                    arrivals.slice(0, 6).map((v) => (v - 130) / 100),
                    p.mode,
                ),
            },
        };
    },
};
