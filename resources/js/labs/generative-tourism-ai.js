import vision from './tourism-vision.js';
import catalog from '../../lembah-puspa.json' with { type: 'json' };
import { tokenize } from '../language.js';
import { pct, table, escape } from '../lab-tools.js';

const documents = catalog.attractions.map((a) => ({
    ...a,
    text:
        a.name +
        ' memerlukan ' +
        a.minutes +
        ' menit dengan harga Rp' +
        a.price +
        '. Minat utama: ' +
        ['alam', 'budaya', 'ketenangan'].filter((_, i) => [a.nature, a.culture, a.quiet][i] >= 4).join(' dan ') +
        '.',
}));
function retrieve(prompt, budget, k) {
    const excluded = new Set('di untuk yang dan apa berapa saya ingin ada ke dari bisa'.split(' '));
    const query = [...new Set(tokenize(prompt).filter((w) => !excluded.has(w)))];
    return documents
        .filter((d) => d.price <= budget)
        .map((d) => {
            const words = new Set(tokenize(d.text));
            return { ...d, score: query.filter((w) => words.has(w)).length / (query.length || 1) };
        })
        .filter((d) => d.score > 0)
        .sort((a, b) => b.score - a.score || a.price - b.price)
        .slice(0, k);
}
async function generate(prompt, docs) {
    if (!window.LanguageModel || (await window.LanguageModel.availability()) !== 'available')
        throw Error('Model lokal belum tersedia di peramban ini. Gunakan mode ekstraktif.');
    const session = await window.LanguageModel.create();
    try {
        return await session.prompt(
            'Jawab singkat dalam bahasa Indonesia. Gunakan hanya fakta dan kutip ID sumber. Jika tidak didukung, nyatakan tidak tahu.\n' +
                docs.map((d) => d.id + ' ' + d.text).join('\n') +
                '\nPertanyaan: ' +
                prompt,
        );
    } finally {
        session.destroy();
    }
}
export default {
    ref: ['Lewis dkk. · RAG', 'https://arxiv.org/abs/2005.11401'],
    fields: {
        a: ['Pertanyaan A', 'Apa kegiatan alam?', 'text'],
        b: ['Pertanyaan B', 'Berapa harga dan durasi Sanggar Tenun?', 'text'],
        budget: ['Anggaran (Rp)', 50000, 0, 100000],
        limit: ['Batas dokumen', 2, 1, 6],
        photo: ['Gambar pendamping B · opsional untuk pencarian multimodal', '.jpg,.jpeg,.png,.webp', 'file'],
        mode: ['Penyusun jawaban', 0, ['Ekstraktif · kutipan katalog', 'Model lokal · jika sudah tersedia']],
    },
    tasks: [
        'Coba dua pertanyaan untuk asisten wisata. Periksa hubungan jawaban dengan fakta pada kartu sumber.',
        'Ubah satu kata kunci. Bandingkan kutipan langsung dan teks baru yang dapat dihasilkan model bahasa.',
        'Mode model lokal opsional hanya berjalan jika peramban sudah menyediakan model. Audit setiap klaim angka pada jawabannya.',
        'Bandingkan tugas pencarian dokumen dengan sintesis gambar. Mengapa katalog teks tidak cukup untuk melatih GAN atau model difusi?',
        'Tulis maksud dan batasan yang spesifik pada pertanyaan B. Bandingkan cakupan kata dengan pertanyaan A.',
        'Batasi pencarian ke satu dokumen. Apakah bukti yang terambil cukup untuk menjawab semua bagian pertanyaan?',
        'Agen menyaring biaya, mencari bukti, lalu menyusun jawaban. Turunkan anggaran hingga salah satu pilihan gugur.',
        'Pertanyaan B memakai gambar pendamping. Jika lebih dari 30% piksel hijau, sistem menambahkan kata “alam”. Bandingkan dengan pencarian A tanpa gambar.',
        'Tanyakan jam buka. Periksa sendiri apakah dokumen berisi informasi waktu operasional atau hanya durasi kegiatan.',
        'Susun pertanyaan untuk wisatawan dengan anggaran terbatas. Verifikasi harga dan kode sumber yang diperoleh.',
        'Uji pertanyaan tentang atraksi di luar katalog. Kapan asisten sebaiknya menolak menjawab?',
    ],
    presets: {
        5: { b: 'Kegiatan budaya di Sanggar Tenun' },
        6: { limit: 1 },
        7: { budget: 30000 },
        8: { a: 'Kegiatan apa yang ada?', b: 'Kegiatan apa yang ada?', budget: 50000 },
        9: { b: 'Kapan jam buka Pasar Desa?' },
        10: { budget: 35000 },
        11: { b: 'Bisakah memesan hotel?' },
    },
    method: 'Enam dokumen katalog simulasi. Skor = proporsi kata unik pertanyaan yang cocok setelah penyaringan. Mode awal merangkai kutipan persis, tanpa LLM. Mode opsional menggunakan Prompt API lokal setelah pencarian. Cek angka hanya mencocokkan urutan digit dengan bukti, sehingga tidak membuktikan ketepatan hubungan, makna, atau kelengkapan jawaban. Gambar pada subbab 8.8 atau unggahan opsional diproses dengan aturan warna Bab 7. Warna hijau hanya petunjuk pencarian, bukan identifikasi lokasi. Keluaran model lokal dapat berubah.',
    async run(p, step) {
        let visual = null;
        if (p.photo || step === 8) {
            const result = await vision.run({ photo: p.photo, brightness: 100, cut: 12, flip: 0 });
            const { counts, w, h } = result.data;
            visual = { green: counts[1] / (w * h), source: result.data.source };
        }
        const results = [],
            rows = [];
        for (const key of ['a', 'b']) {
            const query = key === 'b' && visual?.green > 0.3 ? p[key] + ' alam' : p[key];
            const docs = retrieve(query, p.budget, p.limit);
            const answer = !docs.length
                ? 'Bukti tidak cukup di dalam anggaran.'
                : p.mode
                  ? await generate(query, docs)
                  : docs.map((d) => d.text + ' [' + d.id + ']').join(' ');
            const source = docs.map((d) => d.id + ' ' + d.text).join(' ');
            const nums = answer.match(/\d+/g) || [],
                known = new Set(source.match(/\d+/g));
            const unknown = nums.filter((n) => !known.has(n));
            results.push({ query, answer, docs, unknown });
            for (const d of docs) rows.push([key.toUpperCase(), d.id, d.name, pct(d.score), d.text]);
        }
        return {
            metrics: {
                'Dokumen A': results[0].docs.length,
                'Dokumen B': results[1].docs.length,
                'Angka tanpa bukti': results.flatMap((r) => r.unknown).length,
            },
            figure:
                (visual
                    ? '<figure><img style="margin:auto;max-width:100%" src="' +
                      visual.source +
                      '" alt="Gambar pendamping"><figcaption>Hijau ' +
                      pct(visual.green) +
                      ' · ' +
                      (visual.green > 0.3 ? 'Kueri B ditambah kata alam' : 'Kueri B tidak berubah') +
                      '</figcaption></figure>'
                    : '') +
                results
                    .map((r, i) => '<h3>Jawaban ' + (i ? 'B' : 'A') + '</h3><p>' + escape(r.answer) + '</p>')
                    .join('') +
                table(
                    ['Kueri', 'Sumber', 'Atraksi', 'Cakupan'],
                    rows.map((r) => r.slice(0, 4)),
                ),
            insight:
                'Cakupan kata tinggi tidak menjamin jawaban relevan. Periksa baris sumber di bawah dan tandai klaim yang melampaui katalog.',
            columns: ['Kueri', 'Sumber', 'Atraksi', 'Cakupan', 'Dokumen'],
            rows,
            data: { documents, results, visual },
        };
    },
};
