import catalog from '../../lembah-puspa.json' with { type: 'json' };
import { series, round, pct, mean, escape, table } from '../lab-tools.js';
import { cluster } from '../learning.js';

const locations = [
    [110.41, -7.58],
    [110.425, -7.595],
    [110.435, -7.597],
    [110.44, -7.6],
    [110.412, -7.568],
    [110.403, -7.566],
];
const sample = {
    type: 'FeatureCollection',
    features: catalog.attractions.map((a, i) => ({
        type: 'Feature',
        geometry: { type: 'Point', coordinates: locations[i] },
        properties: {
            name: a.name,
            red: [0.21, 0.19, 0.32, 0.34, 0.1, 0.09][i],
            nir: [0.55, 0.46, 0.34, 0.32, 0.62, 0.68][i],
        },
    })),
};
function distance(a, b) {
    const rad = Math.PI / 180;
    const h =
        Math.sin(((a[1] - b[1]) * rad) / 2) ** 2 +
        Math.cos(a[1] * rad) * Math.cos(b[1] * rad) * Math.sin(((a[0] - b[0]) * rad) / 2) ** 2;
    return 12742 * Math.asin(Math.min(1, Math.sqrt(h)));
}
export default {
    ref: ['NASA · NDVI', 'https://science.nasa.gov/earth/earth-observatory/measuring-vegetation-ndvi-evi/'],
    fields: {
        geo: ['GeoJSON Point · properti name, red, nir (0–1)', '.geojson,.json', 'file'],
        layer: ['Lapisan', 0, ['NDVI', 'Akses', 'Kesesuaian', 'Kelompok']],
        origin: ['Titik masuk (nomor)', 4, 1, 60],
        radius: ['Jangkauan (km)', 5, 0.1, 100, 0.1],
        weight: ['Bobot vegetasi (%)', 45, 0, 100],
        k: ['Kelompok', 2, 2, 6],
    },
    tasks: [
        'Bandingkan lokasi enam atraksi pada skema spasial. Nomor titik mengacu pada urutan tabel.',
        'Ubah nomor pintu masuk. Perhatikan bagaimana jarak relatif mengubah tingkat akses.',
        'Impor FeatureCollection bertitik, koordinat bujur dan lintang WGS84. Hindari titik sensitif atau data pribadi.',
        'Periksa kanal merah dan inframerah dekat. Nilai spektral di contoh ini sintetis, bukan pengamatan satelit.',
        'Gabungkan kedekatan dengan pintu masuk dan indikator vegetasi. Tentukan alasan memilih bobot.',
        'Ganti jumlah kelompok. Perhatikan kedekatan geometris yang belum memperhitungkan hambatan fisik.',
        'Sel raster mengambil nilai titik terdekat. Bandingkan pola warna dengan jarak antarsampel.',
        'Periksa klasifikasi hijau berdasarkan ambang NDVI 0,3. Bandingkan dengan perkiraan tetangga terdekat.',
        'Unduh GeoJSON untuk dibuka di QGIS atau Python. Data Earth Engine perlu dikonversi ke titik dengan reflektansi red dan nir.',
        'Setiap titik disisihkan bergantian saat menguji prediksi NDVI. Bandingkan galat dengan variasi setempat.',
        'Uji skenario potensi lokasi dengan mengubah bobot vegetasi. Periksa apakah prioritas bergeser.',
        'Bandingkan kesesuaian dan aksesibilitas sebelum merekomendasikan pengembangan wisata. Tinjau batas kawasan secara terpisah.',
        'Simpan peta dan data. Sebutkan batas interpolasi jika lokasi pengamatan jarang atau mengelompok.',
    ],
    presets: {
        2: { layer: 1 },
        4: { layer: 0 },
        5: { layer: 2 },
        6: { layer: 3 },
        7: { layer: 0 },
        11: { layer: 2 },
        12: { layer: 1 },
    },
    method: 'NDVI = (NIR − merah)/(NIR + merah). Jarak Haversine dengan radius bumi 6.371 km. Akses = maks(0, 1 − jarak/jangkauan). Skor menggabungkan akses dengan NDVI yang dipotong di nol. K-means memakai koordinat lokal dalam km. Raster skematis menggunakan titik terdekat. MAE validasi silang satu titik keluar tidak mengatasi autokorelasi spasial. Gunakan area lokal tanpa melintasi garis tanggal. Integrasi GIS melalui berkas.',
    interact(container, change) {
        const update = (event) => {
            const marker = event.target.closest('[data-point]');
            if (marker) change('origin', marker.dataset.point);
        };
        const map = container.querySelector('svg');
        map.addEventListener('click', update);
        map.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                update(event);
            }
        });
    },
    async run(p) {
        if (p.geo?.size > 500000) throw Error('GeoJSON maksimal 500 KB.');
        const input = p.geo ? JSON.parse(await p.geo.text()) : sample;
        if (
            input.type !== 'FeatureCollection' ||
            !Array.isArray(input.features) ||
            input.features.length < 2 ||
            input.features.length > 60
        )
            throw Error('Gunakan 2 sampai 60 titik GeoJSON.');
        const points = input.features.map((f, i) => {
            const coords = f.geometry?.coordinates,
                { red, nir, name } = f.properties || {};
            if (
                f.geometry?.type !== 'Point' ||
                !Array.isArray(coords) ||
                coords.length < 2 ||
                !coords.slice(0, 2).every(Number.isFinite) ||
                Math.abs(coords[0]) > 180 ||
                Math.abs(coords[1]) >= 90 ||
                ![red, nir].every((v) => Number.isFinite(v) && v >= 0 && v <= 1) ||
                red + nir === 0
            )
                throw Error('Periksa koordinat dan reflektansi red, nir pada titik ' + (i + 1) + '.');
            return {
                coords: coords.slice(0, 2),
                name: String(name || i + 1).slice(0, 60),
                ndvi: (nir - red) / (nir + red),
                red,
                nir,
            };
        });
        if (p.origin > points.length || p.k > points.length)
            throw Error('Sesuaikan nomor pintu dan jumlah kelompok dengan jumlah titik.');
        const [lon, lat] = points[0].coords;
        const xy = points.map(({ coords: [x, y] }) => [
            (x - lon) * 111.2 * Math.cos((lat * Math.PI) / 180),
            (y - lat) * 111.2,
        ]);
        const { labels } = cluster(xy, p.k);
        const span = Math.max(...xy.flat().map(Math.abs));
        if (!span || span > 500) throw Error('Gunakan lokasi berbeda pada satu kawasan regional hingga 500 km.');
        const locations = xy.map(([x, y]) => [260 + (x * 210) / span, 145 - (y * 117) / span]);
        const nearest = (x, y) =>
            locations
                .map(([a, b], i) => [i, ((x - a) / 210) ** 2 + ((y - b) / 117) ** 2])
                .sort((a, b) => a[1] - b[1])[0][0];
        const errors = [];
        points.forEach((v, i) => {
            v.distance = distance(v.coords, points[p.origin - 1].coords);
            v.access = Math.max(0, 1 - v.distance / p.radius);
            v.score = (p.weight * Math.max(0, v.ndvi) + (100 - p.weight) * v.access) / 100;
            v.group = labels[i] + 1;
            v.predicted = points
                .filter((t) => v !== t)
                .sort((a, b) => distance(v.coords, a.coords) - distance(v.coords, b.coords))[0].ndvi;
            errors.push(Math.abs(v.ndvi - v.predicted));
        });
        const palette = ['#128070', '#db6720', '#5769b9', '#b55095', '#609327', '#086291'];
        const grid = series(52 * 29, (i) => {
            const x = (i % 52) * 10,
                y = Math.floor(i / 52) * 10,
                point = points[nearest(x + 5, y + 5)];
            const value = [(point.ndvi + 1) / 2, point.access, point.score][p.layer];
            return (
                '<rect x="' +
                x +
                '" y="' +
                y +
                '" width="10" height="10" fill="' +
                (p.layer === 3 ? palette[point.group - 1] : '#008778') +
                '" opacity="' +
                (p.layer === 3 ? 0.36 : 0.06 + 0.61 * value) +
                '"/>'
            );
        });
        const markers = locations.map(
            ([x, y], i) =>
                '<g tabindex="0" role="button" data-point="' +
                (i + 1) +
                '" aria-label="Pintu ' +
                escape(points[i].name) +
                '" transform="translate(' +
                x +
                ' ' +
                y +
                ')"><title>' +
                escape(points[i].name) +
                '</title><circle r="11" fill="' +
                (p.origin === i + 1 ? '#c44e09' : '#172e49') +
                '"/><text text-anchor="middle" y="4" fill="white" font-size="12">' +
                (i + 1) +
                '</text></g>',
        );
        const svg =
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 520 290" role="group" aria-label="Peta skematis">' +
            grid.join('') +
            markers.join('') +
            '</svg>';
        const output = {
            type: 'FeatureCollection',
            features: points.map(({ coords, ...properties }) => ({
                type: 'Feature',
                geometry: { type: 'Point', coordinates: coords },
                properties,
            })),
        };
        const link = (file, type, data) =>
            '<a class="text-link" download="tourvia.' +
            file +
            '" href="data:' +
            type +
            ',' +
            encodeURIComponent(data) +
            '">Unduh ' +
            file.toUpperCase() +
            '</a>';
        const best = [...points].sort((a, b) => b.score - a.score)[0];
        const rows = points.map((v, i) => [
            i + 1,
            v.name,
            round(v.ndvi, 3),
            round(v.distance),
            round(v.access),
            round(v.score),
            v.group,
            v.ndvi > 0.3 ? 'Hijau' : 'Lain',
            round(v.predicted, 3),
        ]);
        return {
            metrics: { Titik: points.length, 'MAE NDVI': round(mean(errors), 3), 'Skor maksimum': pct(best.score) },
            note: p.geo ? 'GeoJSON pengguna' : 'Koordinat dan spektrum simulasi',
            figure:
                '<figure>' +
                svg +
                '<figcaption>Pilih titik untuk mengubah pintu masuk · Utara ↑ · Skema tanpa skala · Jingga = pintu masuk · ' +
                (p.layer === 3 ? 'Warna menurut kelompok' : 'Warna lebih pekat = nilai lebih tinggi') +
                '</figcaption></figure>' +
                table(
                    ['No.', 'Lokasi', 'NDVI', 'Km', 'Akses', 'Skor', 'Grup'],
                    rows.slice(0, 6).map((r) => r.slice(0, 7)),
                ),
            insight:
                best.name +
                ' memperoleh skor tertinggi. Periksa izin dan risiko lingkungan sebelum mengambil keputusan.',
            extra:
                '<div class="actions">' +
                link('geojson', 'application/geo+json', JSON.stringify(output)) +
                link('svg', 'image/svg+xml', svg) +
                '</div>',
            columns: ['No', 'Nama', 'NDVI', 'Jarak km', 'Akses', 'Skor', 'Grup', 'Tutupan', 'Estimasi NDVI'],
            rows,
            data: output,
        };
    },
};
