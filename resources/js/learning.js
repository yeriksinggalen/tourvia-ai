import { random, series, mean, sum, round, pct } from './lab-tools.js';
const rng = random();
export const arrivals = series(72, (i) =>
    Math.round(100 + 0.8 * i + 29 * Math.sin((i * Math.PI) / 6) + 20 * (rng() - 0.5)),
);
export function metrics(values, predictions) {
    const errors = values.map((v, i) => Math.abs(v - predictions[i]));
    return {
        MAE: round(mean(errors)),
        RMSE: round(Math.sqrt(mean(errors.map((e) => e * e)))),
        MAPE: pct(mean(errors.map((e, i) => e / values[i]))),
    };
}
export function cluster(rows, count) {
    let centers = series(count, (i) => rows[Math.floor((i * rows.length) / count)]);
    if (count === 2 && rows[0].length === 1) centers = [[Math.min(...rows.flat())], [Math.max(...rows.flat())]];
    let labels;
    for (let step = 0; step < 40; step++) {
        labels = rows.map((row) => {
            const distances = centers.map((c) => sum(row.map((x, j) => (x - c[j]) ** 2)));
            return distances.indexOf(Math.min(...distances));
        });
        centers = centers.map((c, i) => {
            const group = rows.filter((r, j) => labels[j] === i);
            return group.length ? c.map((v, j) => mean(group.map((row) => row[j]))) : c;
        });
    }
    return { centers, labels };
}
