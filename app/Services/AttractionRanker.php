<?php

namespace App\Services;

class AttractionRanker
{
    /**
     * @param  list<array{id: string, name: string, price: int, minutes: int, nature: int, culture: int, quiet: int}>  $attractions
     * @param  array{budget: int, minutes: int, nature: int, culture: int, quiet: int}  $parameters
     * @return array{ranked: list<array<string, mixed>>, excluded: list<array<string, mixed>>}
     */
    public function rank(array $attractions, array $parameters): array
    {
        $criteria = ['nature', 'culture', 'quiet'];
        $maximum = 5 * ($parameters['nature'] + $parameters['culture'] + $parameters['quiet']);
        $ranked = [];
        $excluded = [];

        foreach ($attractions as $attraction) {
            $reasons = [];
            if ($attraction['price'] > $parameters['budget']) {
                $reasons[] = 'biaya';
            }
            if ($attraction['minutes'] > $parameters['minutes']) {
                $reasons[] = 'durasi';
            }
            if ($reasons !== []) {
                $excluded[] = $attraction + ['reasons' => $reasons];

                continue;
            }

            $products = [];
            foreach ($criteria as $criterion) {
                $products[$criterion] = $parameters[$criterion] * $attraction[$criterion];
            }
            $ranked[] = $attraction + [
                'products' => $products,
                'maximum' => $maximum,
                'points' => array_sum($products),
                'score' => round(100 * array_sum($products) / $maximum, 2),
            ];
        }

        usort($ranked, static fn (array $a, array $b): int => $b['points'] <=> $a['points']
            ?: $a['price'] <=> $b['price']
            ?: $a['id'] <=> $b['id']);

        return ['ranked' => $ranked, 'excluded' => $excluded];
    }
}
