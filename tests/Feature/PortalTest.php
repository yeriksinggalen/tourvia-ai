<?php

namespace Tests\Feature;

use PHPUnit\Framework\Attributes\TestWith;
use Tests\TestCase;

class PortalTest extends TestCase
{
    #[TestWith(['/'])]
    #[TestWith(['/applications'])]
    public function test_guests_can_browse_all_applications_in_book_order(string $path): void
    {
        $response = $this->get($path);

        $response->assertOk()->assertSeeTextInOrder([
            'Direktori Aplikasi', 'AI Explorer', 'Smart Destination', 'Tourism Data Hub',
            'Tourism ML Lab', 'Deep Learning Lab', 'Tourism NLP', 'Tourism Vision',
            'Generative Tourism AI', 'Tourism Sentiment', 'Tourism Forecast',
            'Travel Recommender', 'Tourism GeoAI', 'Tourism Marketing AI',
            'Sustainable Tourism AI', 'Responsible AI',
        ]);
    }

    #[TestWith(['smart-destination', 'Evolusi Teknologi Informasi dalam Pariwisata', 'Gap Analysis', 'ai-explorer', 'tourism-data-hub'])]
    #[TestWith(['tourism-data-hub', 'Arsitektur Sistem Informasi Pariwisata', 'Data Profiling', 'smart-destination', 'tourism-ml-lab'])]
    #[TestWith(['tourism-ml-lab', 'Rekayasa dan Seleksi Fitur', 'Random Forest', 'tourism-data-hub', 'deep-learning-lab'])]
    #[TestWith(['deep-learning-lab', 'Arsitektur Transformer', 'Loss Function', 'tourism-ml-lab', 'tourism-nlp'])]
    #[TestWith(['tourism-nlp', 'Representasi dan Ekstraksi Fitur Teks', 'Lemmatization', 'deep-learning-lab', 'tourism-vision'])]
    #[TestWith(['tourism-vision', 'Ekstraksi Fitur dan Evaluasi Model Visual', 'Image Segmentation', 'tourism-nlp', 'generative-tourism-ai'])]
    #[TestWith(['generative-tourism-ai', 'Rekayasa Instruksi', 'Document Retrieval', 'tourism-vision', 'tourism-sentiment'])]
    #[TestWith(['tourism-sentiment', 'Analisis Sentimen Berbasis Aspek', 'Aspect Comparison', 'generative-tourism-ai', 'tourism-forecast'])]
    #[TestWith(['tourism-forecast', 'Karakteristik Data Deret Waktu Pariwisata', 'Moving Average', 'tourism-sentiment', 'travel-recommender'])]
    #[TestWith(['travel-recommender', 'Personalisasi Pengalaman dan Itinerari Wisatawan', 'Similarity Matrix', 'tourism-forecast', 'tourism-geoai'])]
    #[TestWith(['tourism-geoai', 'Pemodelan Data Penginderaan Jauh', 'GeoJSON Import', 'travel-recommender', 'tourism-marketing-ai'])]
    #[TestWith(['tourism-marketing-ai', 'Analitik Media Sosial Pariwisata', 'Campaign Performance', 'tourism-geoai', 'sustainable-tourism-ai'])]
    #[TestWith(['sustainable-tourism-ai', 'Pemodelan Daya Dukung Destinasi Pariwisata', 'Visitor Flow Analysis', 'tourism-marketing-ai', 'responsible-ai'])]
    #[TestWith(['responsible-ai', 'Bias Algoritma dan Keadilan Digital', 'Fairness Evaluation', 'sustainable-tourism-ai', null])]
    public function test_chapter_offers_its_topics_interactive_exercise_exports_and_neighbours(
        string $slug,
        string $topic,
        string $feature,
        string $previous,
        ?string $next,
    ): void {
        $response = $this->get('/applications/'.$slug);

        $response->assertOk()->assertSeeTextInOrder([
            'Siap dipelajari', 'Daftar subbab', $topic, 'Tujuan pembelajaran', 'Pertanyaan pengantar',
            'Lembah Puspa', 'Lingkup bab', $feature, 'Jalankan analisis', 'Hasil JSON', 'Tabel CSV',
            'Metode dan keterbatasan', 'Kode sumber', 'Kembali ke portal',
        ]);
        $response->assertDontSeeText('Dalam pengembangan')
            ->assertSee('resources/js/labs/'.$slug.'.js');
        $response->assertSee(url('/applications/'.$previous));
        if ($next !== null) {
            $response->assertSee(url('/applications/'.$next));
        } else {
            $response->assertDontSee('rel="next"', false);
        }
    }

    #[TestWith(['/applications/unknown'])]
    #[TestWith(['/applications/AI_Explorer'])]
    public function test_unknown_or_invalid_slugs_return_404(string $path): void
    {
        $this->get($path)->assertNotFound();
    }

    #[TestWith(['/datasets', 'Data simulasi (synthetic dataset)'])]
    #[TestWith(['/research', 'Kode sumber tersedia di GitHub'])]
    #[TestWith(['/about', '15 bab dan 164 subbab'])]
    #[TestWith(['/documentation', 'Simpan dan buka kembali'])]
    public function test_guests_can_read_the_portal_information(string $path, string $text): void
    {
        $this->get($path)->assertOk()->assertSeeText($text);
    }
}
