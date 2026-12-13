<p>Rekomendasi bergantung pada tujuan, data, dan aturan yang digunakan. Uji pemahaman Anda melalui {{ count($questions) }} soal. Setiap jawaban bernilai sama.</p>
<form id="quiz">
    <div class="quiz-progress"><b id="question-counter"></b><progress value="0" max="{{ count($questions) }}" aria-label="Jawaban terisi"></progress></div>
    @foreach ($questions as $index => $question)
        <fieldset data-answer="{{ $question['answer'] }}" @if(!$loop->first) hidden @endif>
            <legend>{{ $question['question'] }}</legend>
            @foreach ($question['choices'] as $option => $text)
                <label><input type="radio" name="q{{ $index }}" value="{{ $option }}"> {{ $text }}</label>
            @endforeach
            <div class="explanation-key" hidden>
                <p>{{ $question['why'] }}</p>
                <a href="#1.{{ $question['section'] }}" class="text-link">Tinjau subbab 1.{{ $question['section'] }}</a>
            </div>
        </fieldset>
    @endforeach
    <div class="actions">
        <button class="btn" id="quiz-back" type="button">Kembali</button>
        <button class="btn primary" id="quiz-next" type="submit">Soal berikutnya</button>
    </div>
</form>
<div id="quiz-results" hidden>
    <h3 id="quiz-score" tabindex="-1"></h3>
    <p>Skor menunjukkan hasil latihan saat ini. Tinjau penjelasan di bawah sebelum mencoba kembali.</p>
    <div class="actions">
        <button class="btn primary" id="retry">Ulangi evaluasi</button>
        <button class="btn" data-print>Cetak / PDF</button>
    </div>
    <div id="review"></div>
</div>
