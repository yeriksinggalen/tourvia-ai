<?php

use App\Http\Controllers\ExplorerController;
use App\Http\Controllers\PortalController;
use Illuminate\Support\Facades\Route;

Route::get('/', [PortalController::class, 'index'])->name('portal');
Route::get('/applications', [PortalController::class, 'index'])->name('applications.index');
Route::prefix('applications/ai-explorer')->name('applications.explorer.')->controller(ExplorerController::class)->group(function (): void {
    Route::get('/', 'index')->name('index');
    Route::get('rank', 'rank')->name('rank');
    Route::get('dataset', 'dataset')->name('dataset');
    Route::get('trends', 'trends')->name('trends');
});
Route::get('/applications/{slug}', [PortalController::class, 'show'])
    ->where('slug', '[a-z0-9-]+')->name('applications.show');

Route::view('/datasets', 'information', ['title' => 'Dataset Lembah Puspa'])->name('datasets');
Route::view('/documentation', 'information', ['title' => 'Panduan penggunaan'])->name('documentation');
Route::view('/research', 'information', ['title' => 'Riset dan reproduksibilitas'])->name('research');
Route::view('/about', 'information', ['title' => 'Tentang TOURVIA AI'])->name('about');
