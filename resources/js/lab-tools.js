export const sum = (values) => values.reduce((total, value) => total + value, 0);
export const mean = (values) => sum(values) / values.length;
export const round = (value, digits = 2) => Number(value.toFixed(digits));
export const pct = (value) => round(100 * value, 1) + '%';
export const dot = (a, b) => sum(a.map((x, i) => x * b[i]));
export const cosine = (a, b) => dot(a, b) / (Math.sqrt(dot(a, a) * dot(b, b)) || 1);
export const series = (count, callback) => Array.from({ length: count }, (_, i) => callback(i));
export const escape = (value) =>
    String(value)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;');
export function random(seed = 2027) {
    return () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
export function table(columns, rows) {
    const row = (values, tag) =>
        '<tr>' + values.map((value) => '<' + tag + '>' + escape(value) + '</' + tag + '>').join('') + '</tr>';
    return (
        '<div class="data-scroll"><table><thead>' +
        row(columns, 'th') +
        '</thead><tbody>' +
        rows.map((values) => row(values, 'td')).join('') +
        '</tbody></table></div>'
    );
}
export function bars(pairs, maximum = Math.max(...pairs.map((pair) => Math.abs(pair[1])))) {
    return (
        '<div class="lab-bars">' +
        pairs
            .map(
                ([label, value]) =>
                    '<div><span>' +
                    escape(label) +
                    '</span><meter min="0" max="' +
                    (maximum || 1) +
                    '" value="' +
                    Math.abs(value) +
                    '"></meter><b>' +
                    round(value, 3) +
                    '</b></div>',
            )
            .join('') +
        '</div>'
    );
}
export function lines(names, sets, axis = 'Urutan pengamatan') {
    const colors = ['#008578', '#d4520a', '#4964bf', '#892f89'];
    const values = sets.flat().filter(Number.isFinite);
    const min = Math.min(...values),
        max = Math.max(...values);
    const point = (x, y) => [
        64 + (605 * x) / Math.max(1, sets[0].length - 1),
        185 - (161 * (y - min)) / (max - min || 1),
    ];
    const grid = series(5, (i) => {
        const value = min + ((max - min) * i) / 4,
            y = 185 - (161 * i) / 4;
        return (
            '<path d="M64 ' +
            y +
            'H670" stroke="#dfe5ed"/><text x="59" y="' +
            (y + 5) +
            '" text-anchor="end">' +
            round(value, 3) +
            '</text>'
        );
    });
    const paths = sets.map(
        (set, j) =>
            '<polyline fill="none" stroke="' +
            colors[j] +
            '" stroke-width="3" points="' +
            set.map((v, i) => (v === null ? '' : point(i, v).join(','))).join(' ') +
            '"/>',
    );
    return (
        '<figure><svg viewBox="0 0 690 216" role="img" aria-label="' +
        escape(axis) +
        '">' +
        grid.join('') +
        paths.join('') +
        '<text x="64" y="211">' +
        escape(axis) +
        '</text></svg><figcaption>' +
        names.map((name, i) => '<b style="color:' + colors[i] + '">● ' + escape(name) + '</b>').join('　') +
        '</figcaption></figure>'
    );
}
export function download(file, data, type) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([data], { type }));
    a.download = file;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 15000);
}
