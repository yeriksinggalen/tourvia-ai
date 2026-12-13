<?php

namespace Tests\Feature;

use PHPUnit\Framework\Attributes\TestWith;
use Tests\TestCase;

class ExplorerTest extends TestCase
{
    private const array Preferences = ['budget' => 50000, 'minutes' => 90, 'nature' => 5, 'culture' => 2, 'quiet' => 3];

    public function test_first_chapter_offers_learning_activities_and_navigation(): void
    {
        $this->get('/applications/ai-explorer')
            ->assertOk()
            ->assertSeeText(['AI Concept Explorer', 'Tujuan pembelajaran', 'Pertanyaan pengantar', 'Lembah Puspa', 'Data simulasi', 'Paradigma dan Klasifikasi Kecerdasan Artifisial', 'Hitung rekomendasi', 'Europe PMC', 'Kembali ke portal'])
            ->assertDontSee('rel="prev"', false)
            ->assertSee(url('/applications/smart-destination'))
            ->assertDontSeeText('Dalam pengembangan');
    }

    public function test_preferences_produce_traceable_scores_and_exclusions(): void
    {
        $this->getJson(route('applications.explorer.rank', self::Preferences))
            ->assertOk()
            ->assertJsonCount(5, 'ranked')
            ->assertJsonPath('ranked.0.name', 'Teras Sawah Puspa')
            ->assertJsonPath('ranked.0.products', ['nature' => 20, 'culture' => 6, 'quiet' => 12])
            ->assertJsonPath('ranked.0.score', 76)
            ->assertJsonPath('ranked.1.score', 74)
            ->assertJsonPath('excluded.0.reasons', ['biaya', 'durasi']);
    }

    public function test_inclusive_limits_admit_the_exact_price_and_duration(): void
    {
        $params = ['nature' => 0, 'culture' => 5, 'quiet' => 0] + self::Preferences;

        $this->getJson(route('applications.explorer.rank', $params))
            ->assertOk()
            ->assertJsonPath('ranked.0.name', 'Sanggar Tenun')
            ->assertJsonPath('ranked.0.score', 100)
            ->assertJsonPath('ranked.4.score', 0);
    }

    public function test_equal_scores_favour_the_cheaper_option(): void
    {
        $params = ['budget' => 60000, 'minutes' => 120, 'culture' => 0, 'quiet' => 0] + self::Preferences;

        $this->getJson(route('applications.explorer.rank', $params))
            ->assertOk()
            ->assertJsonCount(0, 'excluded')
            ->assertJsonPath('ranked.0.name', 'Air Terjun Pelangi')
            ->assertJsonPath('ranked.1.name', 'Jelajah Hutan Bambu');
    }

    #[TestWith([['budget' => 0], ['biaya']])]
    #[TestWith([['minutes' => 15], ['durasi']])]
    public function test_no_feasible_options_return_reasons_instead_of_a_recommendation(array $limits, array $reasons): void
    {
        $this->getJson(route('applications.explorer.rank', $limits + self::Preferences))
            ->assertOk()
            ->assertJsonCount(0, 'ranked')
            ->assertJsonCount(6, 'excluded')
            ->assertJsonPath('excluded.0.reasons', $reasons);
    }

    #[TestWith([['nature' => 0, 'culture' => 0, 'quiet' => 0], 'nature'])]
    #[TestWith([['budget' => -1], 'budget'])]
    #[TestWith([['minutes' => 181], 'minutes'])]
    #[TestWith([['culture' => 6], 'culture'])]
    #[TestWith([['nature' => 'invalid'], 'nature'])]
    #[TestWith([['quiet' => 2.5], 'quiet'])]
    #[TestWith([['budget' => null], 'budget'])]
    public function test_invalid_parameters_return_422(array $changes, string $key): void
    {
        $this->getJson(route('applications.explorer.rank', $changes + self::Preferences))
            ->assertUnprocessable()
            ->assertJsonValidationErrors($key);
    }

    #[TestWith(['dataset', 'lembah-puspa.json'])]
    #[TestWith(['trends', 'explorer-trends.json'])]
    public function test_visitors_can_download_the_study_data(string $action, string $filename): void
    {
        $this->get(route('applications.explorer.'.$action))->assertOk()->assertDownload($filename);
    }
}
