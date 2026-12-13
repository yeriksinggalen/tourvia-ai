const quiz = document.querySelector('#quiz');
const fields = [...quiz.querySelectorAll('fieldset')];
const review = document.querySelector('#review');
const summary = document.querySelector('#quiz-results');
const next = document.querySelector('#quiz-next');
const back = document.querySelector('#quiz-back');
let current = 0;

function displayQuestion(index) {
    current = index;
    fields.forEach((field, i) => field.hidden = index !== i);
    quiz.querySelector('progress').value = quiz.querySelectorAll('input:checked').length;
    document.querySelector('#question-counter').textContent = 'Soal ' + (index + 1) + ' dari ' + fields.length;
    back.disabled = index === 0;
    next.disabled = !fields[index].querySelector('input:checked');
    next.textContent = index === fields.length - 1 ? 'Lihat hasil' : 'Soal berikutnya';
}

function grade() {
    let correct = 0;
    review.replaceChildren();
    fields.forEach((field, i) => {
        const chosen = field.querySelector('input:checked');
        const right = field.dataset.answer;
        const matched = chosen.value === right;
        if (matched) correct++;
        const entry = document.createElement('article');
        const heading = document.createElement('h4');
        heading.textContent = (i + 1) + '. ' + field.querySelector('legend').textContent;
        const feedback = document.createElement('p');
        feedback.textContent = (matched ? 'Benar · ' : 'Jawaban Anda · ') + chosen.parentElement.textContent.trim();
        feedback.className = matched ? 'correct' : 'missed';
        entry.append(heading, feedback);
        if (!matched) {
            const answer = document.createElement('b');
            answer.textContent = 'Jawaban benar · ' + field.querySelectorAll('label')[right].textContent.trim();
            entry.append(answer);
        }
        const note = field.querySelector('.explanation-key').cloneNode(true);
        note.hidden = false;
        entry.append(note);
        review.append(entry);
    });
    quiz.hidden = true;
    summary.hidden = false;
    const score = document.querySelector('#quiz-score');
    score.textContent = 'Skor ' + Math.round(correct / fields.length * 100) + ' / 100 · ' + correct + ' jawaban benar';
    quiz.dispatchEvent(new Event('graded'));
    score.focus();
}
quiz.addEventListener('change', () => displayQuestion(current));
back.addEventListener('click', () => displayQuestion(current - 1));
quiz.addEventListener('submit', event => {
    event.preventDefault();
    if (next.disabled) return;
    if (current === fields.length - 1) grade();
    else displayQuestion(current + 1);
});
document.querySelector('#retry').addEventListener('click', () => {
    quiz.reset();
    quiz.hidden = false;
    summary.hidden = true;
    displayQuestion(0);
    quiz.scrollIntoView({ block: 'nearest' });
});
displayQuestion(0);
