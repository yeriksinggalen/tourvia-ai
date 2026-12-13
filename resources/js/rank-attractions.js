/**
 * Browser equivalent of AttractionRanker for static hosting.
 * Input ranges and integer steps are enforced by the same form as Laravel.
 */
export function rankAttractions(dataset, parameters) {
    const { budget, minutes, nature, culture, quiet } = parameters;
    const maximum = 5 * (nature + culture + quiet);
    const ranked = [];
    const excluded = [];

    for (const attraction of dataset.attractions) {
        const reasons = [];
        if (attraction.price > budget) reasons.push('biaya');
        if (attraction.minutes > minutes) reasons.push('durasi');
        if (reasons.length) {
            excluded.push({ ...attraction, reasons });
            continue;
        }

        const products = {
            nature: nature * attraction.nature,
            culture: culture * attraction.culture,
            quiet: quiet * attraction.quiet,
        };
        const points = products.nature + products.culture + products.quiet;
        const score = Math.round(10000 * points / maximum) / 100;
        ranked.push({ ...attraction, products, maximum, points, score });
    }

    ranked.sort((a, b) => b.points - a.points || a.price - b.price || a.id.localeCompare(b.id));
    return {
        dataset, parameters,
        method: 'Weighted sum v1.0 · 100 × Σ(w × x) / (5 × Σw)',
        limitations: 'Skor preferensi pada data simulasi. Tidak mengukur probabilitas atau akurasi.',
        ranked, excluded,
    };
}
