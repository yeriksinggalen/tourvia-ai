<?php

namespace App\Http\Controllers;

use Illuminate\Contracts\View\View;
use Illuminate\Support\Facades\File;

class PortalController extends Controller
{
    public function index(): View
    {
        $apps = $this->chapters();

        return view('portal', [
            'apps' => $apps,
            'categories' => array_unique(array_column($apps, 'category')),
        ]);
    }

    public function show(string $slug): View
    {
        $apps = $this->chapters();
        $slugs = array_keys($apps);
        $position = array_search($slug, $slugs, true);
        abort_if($position === false, 404);

        return view('module', [
            'slug' => $slug,
            'item' => $apps[$slug],
            'previous' => $slugs[$position - 1] ?? null,
            'next' => $slugs[$position + 1] ?? null,
            'apps' => $apps,
        ]);
    }

    /**
     * @return array<string, array{name: string, color: string, description: string, question: string, number: string, title: string, sections: list<string>, category: string, objective: string, features: list<string>}>
     */
    private function chapters(): array
    {
        return File::json(resource_path('chapters.json'));
    }
}
