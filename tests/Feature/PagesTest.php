<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\File;
use Tests\TestCase;

class PagesTest extends TestCase
{
    public function test_public_export_keeps_subdirectory_links_and_works_without_php_endpoints(): void
    {
        $this->app->useStoragePath(storage_path('framework/testing/pages-export'));

        $this->artisan('tourvia:export', ['--no-interaction' => true])->assertSuccessful();

        $root = storage_path('app/private/pages/tourvia-ai');
        $home = File::get($root.'/index.html');
        $explorer = File::get($root.'/applications/ai-explorer/index.html');
        $this->assertStringContainsString('href="/tourvia-ai/applications/ai-explorer/"', $home);
        $this->assertStringContainsString('href="/tourvia-ai/#catalog"', $explorer);
        $this->assertStringContainsString('id="static-attractions"', $explorer);
        $this->assertStringNotContainsString('ai-explorer/rank', $explorer);
        $this->assertStringContainsString('href="/tourvia-ai/lembah-puspa.json"', $explorer);
        $this->assertFileEquals(resource_path('lembah-puspa.json'), $root.'/lembah-puspa.json');
        $this->assertFileEquals(resource_path('explorer-trends.json'), $root.'/explorer-trends.json');
        $this->assertFileDoesNotExist($root.'/.env');
        $this->assertFileDoesNotExist($root.'/index.php');
        foreach (File::json(resource_path('chapters.json')) as $slug => $chapter) {
            $this->assertStringContainsString($chapter['name'], File::get($root.'/applications/'.$slug.'/index.html'));
        }
    }
}
