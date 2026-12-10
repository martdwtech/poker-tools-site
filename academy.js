'use strict';

const academyCopy = JSON.parse(document.querySelector('#academy-copy').textContent);
const academyPage = document.querySelector('.academy');
let academyStorage;
try {
  academyStorage = window.localStorage;
} catch {
  academyStorage = undefined;
}
const { progress: academyState, available: academyStorageAvailable } = readAcademyProgress(academyStorage);
const warning = document.querySelector('[data-storage-warning]');
const percentFormat = new Intl.NumberFormat(document.documentElement.lang, { style: 'percent', maximumFractionDigits: 0 });

function persistAcademy() {
  warning.hidden = saveAcademyProgress(academyStorage, academyState);
}

function showCatalogue() {
  const links = new Map([...document.querySelectorAll('[data-lesson-link]')].map(link => [link.dataset.lessonLink, link]));
  const resume = document.querySelector('[data-continue]');
  const last = links.get(academyState.last);
  if (last) {
    const hasAnswers = Object.keys(academyState.lessons[academyState.last]?.answers ?? {}).length > 0;
    resume.setAttribute('href', last.getAttribute('href') + (hasAnswers ? '#academy-quiz' : ''));
    resume.hidden = false;
  }
  const bookmarkList = document.querySelector('[data-bookmarks]');
  for (const id of academyState.bookmarks) {
    if (!links.has(id)) continue;
    const link = links.get(id).cloneNode(true);
    link.removeAttribute('data-lesson-link');
    const item = document.createElement('li');
    item.append(link);
    bookmarkList.append(item);
  }
  document.querySelector('[data-no-bookmarks]').hidden = bookmarkList.children.length > 0;
  for (const module of document.querySelectorAll('[data-module]')) {
    const ids = module.dataset.lessons.split(' ');
    const completed = ids.filter(id => academyState.lessons[id]?.completed).length;
    module.textContent = `${completed}/${ids.length} (${percentFormat.format(completed / ids.length)}) ${academyCopy.published}`;
  }
  for (const badge of document.querySelectorAll('[data-completed]')) {
    const lesson = academyState.lessons[badge.dataset.completed];
    badge.hidden = !lesson?.completed;
    if (!badge.hidden) badge.textContent = `${academyCopy.complete} · ${academyCopy.bestScore
      .replace('{correct}', lesson.best).replace('{total}', badge.dataset.quizSize)}`;
  }
}

function toggleState(group, selected) {
  for (const button of group) button.setAttribute('aria-pressed', String(button === selected));
}

function showLesson(id) {
  const record = academyState.lessons[id] ??= { answers: {}, best: 0, completed: false };
  academyState.last = id;
  persistAcademy();
  const bookmark = document.querySelector('[data-bookmark]');
  const resumeQuiz = document.querySelector('[data-resume-quiz]');
  const restart = document.querySelector('[data-restart]');
  const retry = document.querySelector('[data-retry]');
  const scoreOutput = document.querySelector('[data-quiz-score]');
  const questions = [...document.querySelectorAll('[data-question]')];
  const solutions = questions.map(question => Number(question.dataset.correct));
  let review = null;

  function showBookmark() {
    const saved = academyState.bookmarks.includes(id);
    bookmark.setAttribute('aria-pressed', String(saved));
    bookmark.textContent = saved ? academyCopy.removeBookmark : academyCopy.addBookmark;
  }

  function displayQuiz() {
    for (const [index, question] of questions.entries()) {
      const picked = record.answers[index];
      const answered = picked !== undefined;
      question.hidden = review !== null && !review.has(index);
      for (const button of question.querySelectorAll('[data-answer]')) {
        const value = Number(button.dataset.answer);
        button.setAttribute('aria-pressed', String(answered && value === picked));
        button.setAttribute('aria-disabled', String(answered));
        button.dataset.state = answered && value === solutions[index] ? 'correct'
          : answered && value === picked ? 'incorrect' : '';
      }
      question.querySelector('[data-verdict]').textContent = answered
        ? (picked === solutions[index] ? academyCopy.correct : academyCopy.wrong) : '';
      question.querySelector('[data-reason]').hidden = !answered;
    }
    const score = academyQuizScore(record.answers, solutions);
    if (score.answered === score.total) {
      record.completed = true;
      record.best = Math.max(record.best, score.correct);
    }
    scoreOutput.textContent = score.answered === score.total
      ? [academyCopy.quizResult.replace('{correct}', score.correct).replace('{total}', score.total),
        score.correct === score.total ? academyCopy.noMistakes : ''].filter(Boolean).join(' · ')
      : '';
    restart.hidden = score.answered === 0;
    retry.hidden = score.answered !== score.total || score.correct === score.total;
    resumeQuiz.hidden = score.answered === 0;
  }

  function startQuestions(indices) {
    review = indices;
    for (const index of indices ?? solutions.keys()) delete record.answers[index];
    displayQuiz();
    persistAcademy();
    document.querySelector('#academy-quiz-title').focus();
  }

  bookmark.addEventListener('click', () => {
    academyState.bookmarks = academyState.bookmarks.includes(id)
      ? academyState.bookmarks.filter(bookmarked => bookmarked !== id) : [...academyState.bookmarks, id];
    showBookmark();
    persistAcademy();
  });
  document.querySelector('#academy-quiz').addEventListener('click', event => {
    const button = event.target.closest('[data-answer]');
    if (!button) return;
    const index = Number(button.closest('[data-question]').dataset.question);
    if (Object.hasOwn(record.answers, index)) return;
    record.answers[index] = Number(button.dataset.answer);
    displayQuiz();
    persistAcademy();
  });
  restart.addEventListener('click', () => startQuestions(null));
  retry.addEventListener('click', () => startQuestions(new Set(
    solutions.flatMap((correct, i) => record.answers[i] === correct ? [] : [i]),
  )));
  showBookmark();
  displayQuiz();
}

function enableWidgets() {
  const streets = [...document.querySelectorAll('[data-street]')];
  const cards = [...document.querySelectorAll('[data-board] .academy-card')];
  const walkthrough = document.querySelector('[data-walkthrough]');
  function showStreet(button) {
    const count = Number(button.dataset.street);
    toggleState(streets, button);
    cards.forEach((card, index) => { card.hidden = index >= count; });
    document.querySelector('[data-empty-board]').hidden = count !== 0;
    for (const rival of document.querySelectorAll('[data-academy-rival]')) rival.hidden = count < cards.length;
    if (walkthrough) {
      walkthrough.querySelector('[data-step-caption]').textContent = button.dataset.stepNote;
      const showdown = count === cards.length;
      for (const card of walkthrough.querySelectorAll('[data-win-label]')) {
        card.classList.toggle('winning-card', showdown);
        card.setAttribute('aria-label', showdown ? card.dataset.winLabel : card.dataset.cardLabel);
      }
    }
  }
  for (const button of streets) button.addEventListener('click', () => showStreet(button));
  if (walkthrough) showStreet(streets[0]);

  const phases = [...document.querySelectorAll('[data-position-phase]')];
  for (const button of phases) {
    button.addEventListener('click', () => {
      toggleState(phases, button);
      const phase = Number(button.dataset.positionPhase);
      for (const seat of document.querySelectorAll('[data-order]')) {
        const position = seat.dataset.order.split(' ')[phase];
        seat.querySelector('[data-seat-order]').textContent = position;
        seat.classList.toggle('first-seat', position === '1');
        if (position === '1') document.querySelector('[data-first-action]').textContent = `${academyCopy.first}: ${seat.dataset.seat}`;
      }
    });
  }

  const matrix = document.querySelector('.academy-matrix');
  const cells = [...(matrix?.querySelectorAll('[data-hand-category]') ?? [])];
  matrix?.addEventListener('click', event => {
    const cell = event.target.closest('[data-hand-category]');
    if (!cell) return;
    toggleState(cells, cell);
    document.querySelector('[data-matrix-result]').textContent = academyCopy.matrixDetails
      .replace('{hand}', cell.dataset.handCategory).replace('{count}', cell.dataset.combinations);
  });
  matrix?.addEventListener('focusin', event => {
    if (!cells.includes(event.target)) return;
    for (const cell of cells) cell.tabIndex = cell === event.target ? 0 : -1;
  });
  matrix?.addEventListener('keydown', event => {
    const index = cells.indexOf(event.target);
    if (index < 0) return;
    const row = Math.floor(index / 13);
    const column = index % 13;
    const shifts = {
      ArrowRight: column < 12 ? 1 : 0, ArrowLeft: column > 0 ? -1 : 0,
      ArrowUp: row > 0 ? -13 : 0, ArrowDown: row < 12 ? 13 : 0,
      Home: -column, End: 12 - column,
    };
    if (!Object.hasOwn(shifts, event.key)) return;
    event.preventDefault();
    cells[index + shifts[event.key]].focus();
  });

  const phaseSelection = document.querySelector('[data-position-phase][aria-pressed="true"]');
  phaseSelection?.click();

  const drill = document.querySelector('[data-drill]');
  drill?.addEventListener('submit', event => {
    event.preventDefault();
    const entry = drill.querySelector('input').value.trim().replace(',', '.');
    const value = /^\d+(\.\d+)?$/.test(entry) ? Number(entry) : NaN;
    const correct = Math.abs(value - Number(drill.dataset.expected)) < 0.000001;
    drill.querySelector('[data-drill-result]').textContent = correct ? academyCopy.correct : academyCopy.wrong;
    drill.querySelector('[data-explanation]').hidden = false;
  });
}

warning.hidden = academyStorageAvailable;
for (const item of document.querySelectorAll('[data-academy-controls]')) item.hidden = false;
if (academyPage.dataset.lesson) {
  showLesson(academyPage.dataset.lesson);
  enableWidgets();
} else {
  showCatalogue();
}
