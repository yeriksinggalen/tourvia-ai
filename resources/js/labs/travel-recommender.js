import catalog from '../../lembah-puspa.json' with { type: 'json' };
import { sum, round, pct, cosine, table, bars } from '../lab-tools.js';

const items = catalog.attractions;
const ratings = [
    [5, 4, 1, 1, 5, 5],
    [1, 3, 5, 5, 2, 1],
    [4, 5, 2, 2, 5, 4],
    [2, 4, 5, 4, 2, 1],
    [4, 5, 4, 3, 4, 4],
];
const histories = [
    [5, 0, 1, 0, 0, 0],
    [1, 0, 5, 0, 0, 0],
    [0, 4, 0, 2, 0, 0],
];
const truths = [
    [1, 4, 5],
    [1, 3],
    [0, 4],
];
const gains = (items) => sum(items.map((v, i) => v / Math.log2(i + 2)));
export default {
    ref: ['Google · Sistem rekomendasi', 'https://developers.google.com/machine-learning/recommendation/overview'],
    fields: {
        nature: ['Alam (0–5)', 4, 0, 5],
        culture: ['Budaya (0–5)', 2, 0, 5],
        quiet: ['Ketenangan (0–5)', 4, 0, 5],
        persona: ['Riwayat contoh', 0, ['A · Alam', 'B · Budaya', 'C · Campuran']],
        weight: ['Bobot konten (%)', 60, 0, 100],
        budget: ['Anggaran (Rp)', 100000, 0, 500000],
        time: ['Waktu (menit)', 180, 0, 600],
        k: ['Top K', 3, 1, 6],
    },
    tasks: [
        'Pilih kegiatan untuk wisatawan yang baru tiba di Lembah Puspa. Ubah minat dan amati perubahan urutan.',
        'Bedakan minat yang dinyatakan pada formulir dari perilaku sebelumnya. Coba profil yang bertentangan dengan riwayat.',
        'Katalog menyediakan atribut kegiatan, riwayat memberi penilaian. Periksa nilai keduanya di tabel.',
        'Gunakan bobot konten 100%. Bandingkan arah vektor minat dan atribut atraksi dengan kosinus.',
        'Gunakan riwayat saja. Bandingkan kontribusi lima pengguna pembanding terhadap peringkat.',
        'Gabungkan skor atribut dan kolaboratif. Cari bobot yang mengubah peringkat pertama.',
        'Kurangi waktu atau dana. Periksa atraksi yang gugur sebelum pemeringkatan.',
        'Periksa jadwal yang disusun menurut peringkat. Pastikan total biaya dan durasi tidak melampaui batas.',
        'Ubah K dan periksa presisi, recall serta NDCG terhadap daftar relevansi yang disisihkan.',
        'Uji rekomendasi untuk profil budaya. Bandingkan pilihan utama dengan riwayat dan kebutuhan saat ini.',
        'Jelaskan mengapa rekomendasi akurat belum tentu membentuk jadwal terbaik. Ekspor urutan pilihan.',
    ],
    presets: { 4: { weight: 100 }, 5: { weight: 0 }, 6: { weight: 60 }, 10: { persona: 1, culture: 5, nature: 1 } },
    method: 'Kosinus konten memakai tiga atribut. Skor kolaboratif = rerata rating / 5 berbobot kosinus pengguna pada item bersama. Item yang pernah dinilai dikeluarkan. Skor akhir adalah kombinasi linear. Presisi = hit/K, recall = hit/seluruh relevan, NDCG = jumlah hit/log₂(posisi+1) dibagi nilai ideal. Relevansi simulasi tetap mencakup item di luar batas. Jadwal greedy mengabaikan perjalanan dan jam buka.',
    run(p, step) {
        const profile = [p.nature, p.culture, p.quiet],
            history = histories[p.persona],
            relevant = truths[p.persona];
        if (!sum(profile) && p.weight) throw Error('Pilih setidaknya satu minat atau gunakan bobot konten 0.');
        const similarity = ratings.map((row) =>
            cosine(
                history,
                row.map((v, i) => (history[i] ? v : 0)),
            ),
        );
        const candidates = items
            .map((item, i) => {
                const content = cosine(profile, [item.nature, item.culture, item.quiet]);
                const collaborative = sum(ratings.map((row, j) => similarity[j] * row[i])) / (5 * sum(similarity));
                return {
                    ...item,
                    i,
                    content,
                    collaborative,
                    score: (content * p.weight + collaborative * (100 - p.weight)) / 100,
                };
            })
            .filter((a) => !history[a.i] && a.price <= p.budget && a.minutes <= p.time)
            .sort((a, b) => b.score - a.score);
        const top = candidates.slice(0, p.k),
            hits = top.map((a) => Number(relevant.includes(a.i)));
        const plan = [];
        let cost = 0,
            time = 0;
        for (const a of top) {
            if (cost + a.price > p.budget || time + a.minutes > p.time) continue;
            plan.push([a.name, time, time + a.minutes, a.price]);
            cost += a.price;
            time += a.minutes;
        }
        return {
            metrics: {
                ['Presisi@' + p.k]: pct(sum(hits) / p.k),
                Recall: pct(sum(hits) / relevant.length),
                NDCG: round(gains(hits) / gains(relevant.slice(0, p.k).map(() => 1)), 3),
            },
            figure:
                bars(
                    top.map((a) => [a.name, a.score]),
                    1,
                ) + table(['Jadwal', 'Mulai (mnt)', 'Selesai', 'Rp'], plan),
            insight: plan.length
                ? 'Total Rp' +
                  cost.toLocaleString('id') +
                  ' selama ' +
                  time +
                  ' menit. ' +
                  (top.length < p.k
                      ? 'Posisi kosong dihitung sebagai tidak relevan.'
                      : 'Tinjau waktu perpindahan sebelum memilih jadwal.')
                : 'Tidak ada kegiatan baru yang memenuhi kedua batas. Naikkan anggaran atau waktu.',
            extra:
                step === 5
                    ? table(
                          ['Pengguna', 'Kemiripan'],
                          similarity.map((v, i) => [i + 1, round(v, 3)]),
                      )
                    : '',
            columns: ['Kegiatan', 'Konten', 'Kolaboratif', 'Gabungan', 'Relevan'],
            rows: candidates.map((a) => [
                a.name,
                round(a.content, 4),
                round(a.collaborative, 4),
                round(a.score, 4),
                Number(relevant.includes(a.i)),
            ]),
            data: { items, history, ratings, similarity, relevant: relevant.map((i) => items[i].id), plan },
        };
    },
};
