import { pct, round, table } from '../lab-tools.js';

function mask(r, g, b, t) {
    return g - r > t && g - b > t ? 1 : b - r > t && b - g > t ? 2 : 0;
}
function regions(labels, w, h) {
    const found = [],
        seen = new Set();
    labels.forEach((label, index) => {
        if (!label || seen.has(index)) return;
        const queue = [index];
        seen.add(index);
        let left = w,
            top = h,
            right = 0,
            bottom = 0;
        for (let i = 0; i < queue.length; i++) {
            const at = queue[i],
                x = at % w,
                y = Math.floor(at / w);
            left = Math.min(x, left);
            top = Math.min(y, top);
            right = Math.max(right, x);
            bottom = Math.max(bottom, y);
            for (const next of [x > 0 ? at - 1 : -1, x < w - 1 ? at + 1 : -1, at + w, at - w]) {
                if (labels[next] === label && !seen.has(next)) {
                    seen.add(next);
                    queue.push(next);
                }
            }
        }
        if (queue.length >= 40) found.push([label, left, top, right - left + 1, bottom - top + 1, queue.length]);
    });
    return found.sort((a, b) => b[5] - a[5]);
}
export default {
    ref: ['scikit-image · Segmentasi', 'https://scikit-image.org/skimage-tutorials/lectures/4_segmentation.html'],
    fields: {
        photo: ['Foto lokal opsional · JPG, PNG, WebP', '.jpg,.jpeg,.png,.webp', 'file'],
        cut: ['Selisih kanal', 12, 0, 150],
        brightness: ['Kecerahan (%)', 100, 30, 180],
        flip: ['Orientasi', 0, ['Asli', 'Cermin horizontal']],
    },
    tasks: [
        'Gunakan ilustrasi Lembah Puspa atau pilih foto lokal. Periksa bagian mana yang dianggap hijau atau biru.',
        'Piksel terdiri dari tiga kanal warna. Amati perubahan luas segmen ketika batas selisih kanal dinaikkan.',
        'Bandingkan ilustrasi dengan foto sendiri. Catat perbedaan pencahayaan dan proporsi area.',
        'Cerminkan citra atau naikkan kecerahannya. Apakah klasifikasi dominan ikut berubah?',
        'Bandingkan kelas warna dominan dengan isi gambar. Hijau dapat berasal dari atap maupun daun.',
        'Kotak membatasi komponen terhubung. Uji kapan dua wilayah bergabung atau objek kecil hilang.',
        'Naikkan ambang selisih warna. Tinjau perubahan batas vegetasi potensial dan wilayah biru.',
        'Bandingkan keputusan dengan enam contoh warna berlabel. Periksa kesalahan sebelum menyimpulkan kualitas metode.',
        'Cari kandidat area hijau di sekitar air terjun. Validasi secara visual dengan citra asli.',
        'Sebutkan dua penyebab salah deteksi. Jelaskan data anotasi yang diperlukan untuk pengenalan objek wisata.',
    ],
    presets: {
        2: { cut: 20 },
        4: { flip: 1, brightness: 130 },
        5: { flip: 0, brightness: 100 },
        6: { cut: 6 },
        7: { cut: 42 },
        8: { cut: 10 },
        9: { cut: 22 },
    },
    method: 'Citra disampel ke lebar 240 piksel. G > maksimum(R,B) + ambang menandai hijau, dengan aturan simetris untuk biru. Kotak memakai konektivitas empat tetangga minimal 40 piksel. Proporsi piksel mengukur cakupan, bukan probabilitas objek. Evaluasi memakai enam warna sintetis, tanpa klaim akurasi pada foto atau identitas atraksi.',
    async run(p) {
        if (
            p.photo &&
            (p.photo.size > 6000000 || !['image/jpeg', 'image/png', 'image/webp'].includes(p.photo.type))
        )
            throw Error('Gunakan JPG, PNG atau WebP hingga 6 MB.');
        const image = new Image();
        image.src = p.photo
            ? URL.createObjectURL(p.photo)
            : new URL('lembah-puspa.webp', document.querySelector('link[rel=icon]').href).href;
        try {
            await image.decode();
        } finally {
            if (p.photo) URL.revokeObjectURL(image.src);
        }
        const w = 240,
            h = Math.min(320, Math.max(1, Math.round((w * image.height) / image.width)));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (p.flip) {
            ctx.translate(w, 0);
            ctx.scale(-1, 1);
        }
        ctx.filter = 'brightness(' + p.brightness + '%)';
        ctx.drawImage(image, 0, 0, w, h);
        ctx.resetTransform();
        ctx.filter = 'none';
        const source = canvas.toDataURL(),
            pixels = ctx.getImageData(0, 0, w, h),
            rgb = pixels.data,
            labels = [];
        const colors = [
                [224, 231, 237],
                [0, 143, 111],
                [37, 116, 201],
            ],
            counts = [0, 0, 0];
        for (let i = 0; i < rgb.length; i += 4) {
            const label = mask(rgb[i], rgb[i + 1], rgb[i + 2], p.cut);
            labels.push(label);
            counts[label]++;
            rgb.set(colors[label], i);
        }
        ctx.putImageData(pixels, 0, 0);
        const boxes = regions(labels, w, h);
        ctx.strokeStyle = '#ea5c0b';
        for (const [, x, y, width, height] of boxes.slice(0, 6))
            ctx.strokeRect(x + 0.5, y + 0.5, width - 1, height - 1);
        const samples = [
            [45, 135, 54, 1],
            [95, 113, 100, 1],
            [70, 94, 170, 2],
            [106, 111, 119, 2],
            [180, 180, 180, 0],
            [140, 85, 40, 0],
        ];
        const correct = samples.filter(([r, g, b, y]) => mask(r, g, b, p.cut) === y).length;
        const classes = ['Lainnya', 'Hijau', 'Biru'];
        const figure =
            '<figure style="display:flex;gap:2%"><img style="width:49%;object-fit:contain" alt="Masukan" src="' +
            source +
            '"><img style="width:49%;object-fit:contain" alt="Masker dan kotak" src="' +
            canvas.toDataURL() +
            '"></figure>';
        return {
            metrics: {
                Hijau: pct(counts[1] / labels.length),
                Biru: pct(counts[2] / labels.length),
                Wilayah: boxes.length,
                'Benar · uji warna': correct + ' / 6',
            },
            figure,
            insight:
                'Kelas dominan: ' +
                classes[counts.indexOf(Math.max(...counts))] +
                '. Kiri menampilkan masukan, kanan menampilkan hingga enam kotak terbesar. Konfirmasikan jenis objek pada gambar asli.',
            note: p.photo ? 'Citra pengguna · Diproses lokal' : 'Ilustrasi simulasi · Lembah Puspa',
            columns: ['Kelas', 'X', 'Y', 'Lebar', 'Tinggi', 'Piksel'],
            rows: boxes.map(([c, ...rest]) => [classes[c], ...rest]),
            data: { samples, w, h, counts, source },
        };
    },
};
