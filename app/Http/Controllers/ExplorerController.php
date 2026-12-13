<?php

namespace App\Http\Controllers;

use App\Http\Requests\RankAttractionsRequest;
use App\Services\AttractionRanker;
use Illuminate\Contracts\View\View;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\File;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class ExplorerController extends Controller
{
    public function index(): View
    {
        $apps = File::json(resource_path('chapters.json'));

        $trends = File::json(resource_path('explorer-trends.json'));
        $peak = collect($trends['series'])->pluck('counts')->flatten()->max();

        return view('explorer.index', [
            'item' => $apps['ai-explorer'],
            'apps' => $apps,
            'dataset' => File::json(resource_path('lembah-puspa.json')),
            'trends' => $trends,
            'ceiling' => max(10, (int) ceil($peak / 10) * 10),
            'lessons' => File::json(resource_path('explorer-lessons.json')),
            'questions' => File::json(resource_path('explorer-quiz.json')),
            'algorithm' => File::get(config('tourvia.static') ? resource_path('js/rank-attractions.js') : app_path('Services/AttractionRanker.php')),
        ]);
    }

    public function rank(RankAttractionsRequest $request, AttractionRanker $ranker): JsonResponse
    {
        $dataset = File::json(resource_path('lembah-puspa.json'));
        $parameters = array_map('intval', $request->validated());

        return response()->json([
            'dataset' => $dataset,
            'parameters' => $parameters,
            'method' => 'Weighted sum v1.0 · 100 × Σ(w × x) / (5 × Σw)',
            'limitations' => 'Skor preferensi pada data simulasi. Tidak mengukur probabilitas atau akurasi.',
            ...$ranker->rank($dataset['attractions'], $parameters),
        ]);
    }

    public function dataset(): BinaryFileResponse
    {
        return response()->download(resource_path('lembah-puspa.json'));
    }

    public function trends(): BinaryFileResponse
    {
        return response()->download(resource_path('explorer-trends.json'));
    }
}
