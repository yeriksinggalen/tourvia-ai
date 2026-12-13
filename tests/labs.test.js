import test from 'node:test';
import assert from 'node:assert/strict';
import chapters from '../resources/chapters.json' with { type: 'json' };
import { parseRows } from '../resources/js/spreadsheet.js';

async function run(number, config = {}, lesson = 1) {
    const slug = Object.keys(chapters)[number - 1];
    const { default: lab } = await import('../resources/js/labs/' + slug + '.js');
    const defaults = Object.fromEntries(
        Object.entries(lab.fields).map(([key, [, value, type]]) => [key, type === 'file' ? undefined : value]),
    );
    return lab.run({ ...defaults, ...lab.presets?.[lesson], ...config }, lesson);
}
test('Every subchapter has its own exercise and reproducible output', async () => {
    for (const [slug, chapter] of Object.entries(chapters).slice(1)) {
        const { default: lab } = await import('../resources/js/labs/' + slug + '.js');
        assert.equal(new Set(lab.tasks).size, chapter.sections.length);
        if (chapter.number === '07') continue; // Image decoding requires a browser.
        const output = await run(+chapter.number);
        assert.deepEqual(output, await run(+chapter.number));
        assert.ok(output.rows.every((row) => row.length === output.columns.length));
        assert.doesNotMatch(output.figure, /NaN|undefined|Infinity/);
    }
});
test('Readiness includes sensor downtime and a gap per dimension', async () => {
    const { metrics, rows } = await run(2, { online: 0 });
    assert.equal(metrics['Laporan per hari'], 0);
    assert.equal(metrics.Kesiapan, '56 / 100');
    assert.equal(rows[1][2], 40);
});
test('CSV quoting, duplicate detection, empty cells and joins preserve the source', async () => {
    assert.deepEqual(parseRows('"A,B",1,2\n'), [['A,B', '1', '2']]);
    assert.throws(() => parseRows('"unfinished'));
    const source = 'id,kode,n\n1,LP01,20\n2,LP02,\n1,LP02,600\n3,LP05,30\n4,LP99,10';
    const { rows, data } = await run(3, { source });
    assert.equal(data.raw.length, 5);
    assert.deepEqual(rows[1], ['2', 'LP02', 'Teras Sawah Puspa', 25, 0.5]);
    assert.equal(rows.length, 3);
    await assert.rejects(run(3, { source: 'id,name,count\nX,LPXX,1' }));
});
test('Classifiers evaluate only the held-out period', async () => {
    for (const model of [0, 1, 2, 3, 4, 5]) {
        const { rows, metrics } = await run(4, { model, train: 43 });
        assert.equal(rows[0][0], 44);
        assert.equal(rows.length, 29);
        assert.equal(
            metrics['Akurasi uji'],
            Math.round((rows.filter((r) => r[2] === r[3]).length / 29) * 1000) / 10 + '%',
        );
    }
});
test('Neural loss tracks every epoch and prediction stays finite', async () => {
    for (const mode of [0, 1, 2, 3, 4]) {
        const { data, rows } = await run(5, { mode, epochs: 8 });
        assert.equal(data.history.length, 8);
        assert.ok(rows.every((r) => Number.isFinite(r[2])));
        assert.equal(rows[0][0], 55);
    }
});
test('Bigrams remain within a single document', async () => {
    const { rows } = await run(6, { text: 'air biru\nair bersih', gram: 2 });
    assert.deepEqual(
        rows.map((r) => r[0]),
        ['air biru', 'air bersih'],
    );
});
test('Retrieval respects maximum price and declines absent evidence', async () => {
    const { data } = await run(8, { budget: 25000, a: 'Sanggar Tenun', b: 'Teras Sawah' });
    assert.equal(data.results[0].docs.length, 0);
    assert.deepEqual(
        data.results[1].docs.map((d) => d.id),
        ['LP02'],
    );
});
test('Aspect polarity handles negation on either side of a contrast', async () => {
    const { rows } = await run(9, { aspect: 3, text: 'petugas ramah tetapi toilet tidak bersih' });
    assert.equal(rows[0][1], 'Negatif');
});
test('Moving average does not consume the test observation', async () => {
    const { rows, data } = await run(10, { window: 1, horizon: 6 });
    assert.equal(rows.length, 7);
    assert.equal(rows[0][2], data.arrivals[65]);
    assert.equal(rows.at(-1)[1], '');
});
test('Itinerary honors joint constraints and excludes previous visits', async () => {
    const { data, rows } = await run(11, { budget: 50000, time: 85, k: 5 });
    assert.ok(data.plan.reduce((s, r) => s + r[3], 0) <= 50000);
    assert.ok(data.plan.at(-1)[2] <= 85);
    assert.ok(!rows.some((r) => r[0] === 'Sanggar Tenun'));
    assert.deepEqual((await run(11, { time: 0 })).rows, []);
});
test('NDVI is computed from reflectances and changes of origin recalculate distance', async () => {
    const { rows } = await run(12, { origin: 1 });
    assert.equal(rows[0][2], 0.447);
    assert.equal(rows[0][3], 0);
    await assert.rejects(run(12, { origin: 7 }));
});
test('Campaign projection and conversion use different denominators', async () => {
    const { metrics } = await run(13, { budget: 480000 });
    assert.equal(metrics['Pesanan skenario'], 24);
    assert.equal(metrics['Konversi klik'], '10.2%');
});
test('Closing all zones conserves demand and yields zero capacity', async () => {
    const { metrics, rows } = await run(14, { closure: 100 });
    assert.equal(metrics['Batas saran'], 0);
    assert.equal(
        rows.reduce((s, r) => s + r[3], 0),
        1400,
    );
});
test('Equal quality scores yield parity and a fully additive explanation', async () => {
    const { metrics, data, rows } = await run(15, { weight: 0 });
    assert.equal(metrics['Selisih seleksi'], '0 pp');
    assert.equal(metrics['Selisih TPR'], '0 pp');
    assert.equal(
        data.contributions.reduce((s, r) => s + r[1], data.baseline),
        rows[16][4],
    );
});
