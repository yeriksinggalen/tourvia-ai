<?php

namespace App\Console\Commands;

use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Contracts\Http\Kernel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\URL;
use RuntimeException;

#[Signature('tourvia:export')]
#[Description('Render public TOURVIA pages and assets for GitHub Pages')]
class ExportPages extends Command
{
    private const string Origin = 'https://tourvia.invalid';

    private const string Prefix = '/tourvia-ai';

    public function handle(Kernel $kernel): int
    {
        if (File::exists(public_path('hot')) || ! File::exists(public_path('build/manifest.json'))) {
            $this->error('Stop the Vite dev server and run npm run build before exporting.');

            return self::FAILURE;
        }

        config(['tourvia.static' => true, 'session.driver' => 'array', 'app.debug' => false]);
        URL::useOrigin(self::Origin);
        URL::useAssetOrigin(self::Origin);
        URL::forceScheme('https');

        $root = storage_path('app/private/pages'.self::Prefix);
        File::ensureDirectoryExists($root);
        File::cleanDirectory($root);
        File::put($root.'/.nojekyll', '');
        File::ensureDirectoryExists($root.'/build/assets');
        File::ensureDirectoryExists($root.'/portal');
        foreach (File::files(public_path('build/assets')) as $asset) {
            if (in_array($asset->getExtension(), ['css', 'js', 'woff', 'woff2'], true)) {
                File::copy($asset->getPathname(), $root.'/build/assets/'.$asset->getFilename());
            }
        }
        foreach (['brand.svg', 'danau.webp', 'lembah-puspa.webp', 'Plus-Jakarta-Sans-OFL.txt', 'qr-tourvia-ai.svg', 'qr-tourvia-ai.png', 'qr-ai-explorer.svg', 'qr-ai-explorer.png'] as $asset) {
            File::copy(public_path('portal/'.$asset), $root.'/portal/'.$asset);
        }

        $paths = ['', 'applications', 'about', 'documentation', 'research', 'datasets'];
        foreach (array_keys(File::json(resource_path('chapters.json'))) as $slug) {
            $paths[] = 'applications/'.$slug;
        }

        $links = [];
        foreach ($paths as $path) {
            $source = self::Origin.($path === '' ? '' : '/'.$path);
            $target = self::Prefix.($path === '' ? '/' : '/'.$path.'/');
            $links['href="'.$source.'"'] = 'href="'.$target.'"';
            $links['href="'.$source.'#'] = 'href="'.$target.'#';
        }
        foreach (['dataset' => 'lembah-puspa.json', 'trends' => 'explorer-trends.json'] as $route => $file) {
            $links[self::Origin.'/applications/ai-explorer/'.$route] = self::Prefix.'/'.$file;
            File::copy(resource_path($file), $root.'/'.$file);
        }

        foreach ($paths as $path) {
            $response = $kernel->handle(Request::create(self::Origin.'/'.$path));
            if (! $response->isOk()) {
                throw new RuntimeException("Unable to render /{$path} ({$response->getStatusCode()}).");
            }
            $html = strtr($response->getContent(), $links);
            $html = str_replace([self::Origin.'/', 'url("/build/'], [self::Prefix.'/', 'url("'.self::Prefix.'/build/'], $html);
            if (preg_match('~tourvia\.invalid|127\.0\.0\.1|localhost|/Volumes/|/Users/|_boost/|/applications/ai-explorer/rank~', $html, $matches)) {
                throw new RuntimeException("Unexpected development URL in /{$path} ({$matches[0]}).");
            }
            File::ensureDirectoryExists($root.'/'.$path);
            File::put($root.'/'.$path.'/index.html', $html);
        }

        $this->info(count($paths)." pages exported to {$root}");

        return self::SUCCESS;
    }
}
