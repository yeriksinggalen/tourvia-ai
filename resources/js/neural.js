import { random, series, sum, dot, mean } from './lab-tools.js';
const sigmoid = (x) => 1 / (1 + Math.exp(-x));
export function encode(values, mode) {
    if (mode === 1)
        return values
            .slice(2)
            .flatMap((v, i) => [
                Math.max(0, v - values[i]),
                Math.max(0, values[i] - v),
                (v + values[i] + values[i + 1]) / 3,
            ]);
    if (mode === 2 || mode === 3) {
        return [-0.6, 0.3, 0.8, 1].map((weight) => {
            let h = 0,
                c = 0;
            for (const x of values) {
                const z = x + weight * h;
                c = sigmoid(1 - z) * c + sigmoid(z) * Math.tanh(z);
                h = mode === 2 ? Math.tanh(z) : sigmoid(z) * Math.tanh(c);
            }
            return h;
        });
    }
    if (mode === 4) {
        const weights = values.map((x) => Math.exp(x * values.at(-1)));
        return [...weights.map((w, i) => (w * values[i]) / sum(weights)), dot(values, weights) / sum(weights)];
    }
    return values;
}
export function windows(values, mode) {
    const normalized = values.map((v) => (v - 130) / 100);
    return normalized.slice(6).map((y, i) => ({ x: encode(normalized.slice(i, i + 6), mode), y }));
}
export function network(input, width, activation = 0) {
    const rng = random();
    const matrix = (rows, cols) => series(rows, () => series(cols + 1, () => (rng() - 0.5) * Math.sqrt(6 / cols)));
    const layers = [matrix(width, input), matrix(width, width), matrix(1, width)];
    const activate = (x) => (activation ? Math.max(0, x) : Math.tanh(x));
    const derivative = (y) => (activation ? Number(y > 0) : 1 - y * y);
    function forward(x) {
        const states = [x];
        for (const [i, layer] of layers.entries()) {
            const inputs = states.at(-1).concat(1);
            states.push(layer.map((weights) => (i === 2 ? dot(weights, inputs) : activate(dot(weights, inputs)))));
        }
        return states;
    }
    const predict = (x) => forward(x)[3][0];
    function fit(train, validation, { epochs, rate, loss = 0 }) {
        const cost = (rows) =>
            mean(rows.map((r) => (loss ? Math.abs(predict(r.x) - r.y) : (predict(r.x) - r.y) ** 2)));
        return series(epochs, () => {
            for (const { x, y } of train) {
                const states = forward(x),
                    error = states[3][0] - y;
                let delta = [loss ? Math.sign(error) : 2 * error];
                for (let l = 2; l >= 0; l--) {
                    const layer = layers[l],
                        inputs = states[l].concat(1);
                    const previous = l
                        ? states[l].map((out, j) => derivative(out) * sum(layer.map((row, i) => row[j] * delta[i])))
                        : [];
                    layer.forEach((row, i) =>
                        inputs.forEach((v, j) => (row[j] -= rate * Math.max(-2, Math.min(2, delta[i] * v)))),
                    );
                    delta = previous;
                }
            }
            return [cost(train), cost(validation)];
        });
    }
    return { fit, predict, size: layers.flat(2).length };
}
