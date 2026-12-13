import '../css/explorer.css';
import './explorer-ranking.js';
import './explorer-quiz.js';

const sections = [...document.querySelectorAll('[data-section]')];
const links = [...document.querySelectorAll('#syllabus a')];
const byId = id => document.getElementById(id);
const narrow = matchMedia('(max-width: 900px)');
const progressKey = 'tourvia.explorer.completed.v1';
const complete = byId('complete-step');
const completed = new Set();
let active = 0;
try {
    const stored = JSON.parse(localStorage.getItem(progressKey));
    if (Array.isArray(stored)) {
        stored.filter(index => Number.isInteger(index) && sections[index]).forEach(index => completed.add(index));
    }
} catch {
    byId('local-note').textContent = 'Progres hanya tersedia di halaman ini.';
}

function displayProgress() {
    byId('progress-label').textContent = completed.size + ' dari ' + sections.length;
    document.querySelector('.syllabus progress').value = completed.size;
    links.forEach((link, index) => {
        link.classList.toggle('finished', completed.has(index));
        link.setAttribute('aria-label', link.title + (completed.has(index) ? ', selesai' : ''));
    });
    complete.textContent = completed.has(active) ? 'Batalkan selesai' : 'Tandai selesai';
    complete.setAttribute('aria-pressed', String(completed.has(active)));
}

function mark(index, done) {
    if (done) completed.add(index);
    else completed.delete(index);
    try {
        localStorage.setItem(progressKey, JSON.stringify([...completed]));
    } catch {
        byId('local-note').textContent = 'Progres hanya tersedia di halaman ini.';
    }
    displayProgress();
}

function openLesson(moveFocus) {
    active = Math.max(0, links.findIndex(link => link.hash === location.hash));
    sections.forEach((section, index) => {
        section.hidden = index !== active;
        if (index === active) links[index].setAttribute('aria-current', 'step');
        else links[index].removeAttribute('aria-current');
    });
    for (const [id, index] of [['back-step', active - 1], ['next-step', active + 1]]) {
        byId(id).hidden = !links[index];
        if (links[index]) byId(id).href = links[index].hash;
    }
    byId('syllabus').open = !narrow.matches;
    complete.hidden = active === sections.length - 1;
    displayProgress();
    if (moveFocus) {
        sections[active].querySelector('h2').focus({ preventScroll: true });
        byId('workbench').scrollIntoView({ block: 'start' });
    }
}
openLesson(Boolean(location.hash));
window.addEventListener('hashchange', () => openLesson(true));
narrow.addEventListener('change', () => byId('syllabus').open = !narrow.matches);
document.querySelector('.explorer').addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (link && link.hash === location.hash) openLesson(true);
});
complete.addEventListener('click', () => mark(active, !completed.has(active)));
byId('quiz').addEventListener('graded', () => mark(sections.length - 1, true));

for (const group of document.querySelectorAll('[data-options]')) {
    const choices = group.querySelectorAll('[data-choice]');
    const details = group.querySelectorAll('[data-detail]');
    for (const button of choices) {
        button.addEventListener('click', () => {
            choices.forEach(option => option.setAttribute('aria-pressed', String(option === button)));
            details.forEach(detail => detail.hidden = detail.dataset.detail !== button.dataset.choice);
        });
    }
}

for (const select of document.querySelectorAll('.classify select')) {
    select.addEventListener('change', () => {
        const output = select.nextElementSibling;
        const correct = select.value === select.dataset.correct;
        output.textContent = !select.value ? '' : correct ? 'Tepat' : 'Coba lagi';
        output.classList.toggle('correct', correct);
    });
}
byId('safeguards').addEventListener('change', event => {
    const remaining = event.currentTarget.querySelectorAll('input:not(:checked)').length;
    event.currentTarget.querySelector('output').textContent = remaining ? remaining + ' pemeriksaan tersisa.' : 'Semua butir telah ditinjau.';
});

const series = document.querySelectorAll('[data-series]');
const charts = document.querySelectorAll('[data-chart]');
for (const choice of series) {
    choice.addEventListener('click', () => {
        series.forEach(button => button.setAttribute('aria-pressed', String(button === choice)));
        charts.forEach(chart => chart.hidden = chart.dataset.chart !== choice.dataset.series);
    });
}
for (const chart of charts) {
    const years = [...chart.querySelectorAll('[data-year]')];
    const selectYear = (button, index) => {
        years.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
        const { year, count } = button.dataset;
        let message = year + ' · ' + count + ' rekaman. ';
        if (index > 0) {
            const change = count - years[index - 1].dataset.count;
            message += change === 0 ? 'Sama dengan tahun sebelumnya.' :
                Math.abs(change) + (change > 0 ? ' lebih banyak' : ' lebih sedikit') + ' dibandingkan ' + (year - 1) + '.';
        } else message += 'Tahun pertama pengamatan.';
        chart.querySelector('.year-note').textContent = message;
    };
    years.forEach((button, index) => button.addEventListener('click', () => selectYear(button, index)));
    selectYear(years.at(-1), years.length - 1);
}
for (const button of document.querySelectorAll('[data-print]')) {
    button.addEventListener('click', () => window.print());
}
