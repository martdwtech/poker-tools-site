'use strict';

const quiz = document.querySelector('#quiz');
const quizSummary = document.querySelector('#quiz-summary');
const questionHeading = document.querySelector('#quiz-question');
const quizMeter = document.querySelector('#quiz-meter');
const quizChoices = document.querySelector('#quiz-choices');
const quizSelectionCount = document.querySelector('#quiz-selection-count');
const quizFeedback = document.querySelector('#quiz-feedback');
const quizCheck = document.querySelector('#quiz-check');
const quizNext = document.querySelector('#quiz-next');
const quizRestart = document.querySelector('#quiz-restart');
const quizExtra = document.querySelector('#quiz-extra');
const compareChoices = ['Wygrywam', 'Wygrywa rywal', 'Remis'];
const quizSuitNames = ['pik', 'kier', 'karo', 'trefl'];
const quizSuitSymbols = ['♠', '♥', '♦', '♣'];
const quizRankNames = { T: 'dziesiątka', J: 'walet', Q: 'dama', K: 'król', A: 'as' };
const quizCategoryNames = ['wysoka karta', 'para', 'dwie pary', 'trójka', 'strit', 'kolor', 'full', 'kareta', 'poker', 'poker królewski'];

let exerciseSet = mainExercises;
let questionIndex = 0;
let correctCount = 0;

function displayRank(card) { return quizRanks[card % 13]; }
function suitIndex(card) { return Math.floor(card / 13); }
function cardSymbol(card) {
  const rank = displayRank(card);
  return `${rank === 'T' ? 10 : rank}${quizSuitSymbols[suitIndex(card)]}`;
}
function cardName(card) {
  const rank = displayRank(card);
  return `${quizRankNames[rank] ?? rank} ${quizSuitNames[suitIndex(card)]}`;
}

function cardBlock(title, cards, { selectable = false, best, unwanted = [] } = {}) {
  const group = document.createElement('div');
  group.className = 'quiz-card-group';
  const heading = document.createElement('p');
  heading.textContent = title;
  group.append(heading);
  const strip = document.createElement('div');
  strip.className = 'quiz-card-strip';
  for (const card of cards) {
    const piece = document.createElement(selectable ? 'label' : 'span');
    const suit = suitIndex(card);
    piece.className = `playing-card quiz-card${suit === 1 || suit === 2 ? ' red' : ''}`;
    const corner = document.createElement('span');
    const rank = document.createElement('span');
    const suitMark = document.createElement('span');
    const pip = document.createElement('span');
    corner.className = 'card-corner';
    corner.setAttribute('aria-hidden', 'true');
    rank.textContent = displayRank(card) === 'T' ? '10' : displayRank(card);
    suitMark.textContent = pip.textContent = quizSuitSymbols[suit];
    corner.append(rank, suitMark);
    pip.className = 'card-pip';
    pip.setAttribute('aria-hidden', 'true');
    const label = document.createElement('span');
    label.className = 'sr-only';
    label.textContent = cardName(card);
    if (selectable) {
      const input = document.createElement('input');
      input.className = 'quiz-card-input';
      input.type = 'checkbox';
      input.value = card;
      input.setAttribute('aria-label', `${cardSymbol(card)}, ${cardName(card)}`);
      piece.append(input);
    }
    if (best) {
      piece.classList.add(best.cards.includes(card) ? 'best-card' : 'unused-card');
      if (best.cards.includes(card)) label.textContent += ', w najlepszej piątce';
    }
    if (unwanted.includes(card)) {
      piece.classList.add('unwanted-card');
      label.textContent += ', zaznaczona niepotrzebnie';
    }
    piece.append(corner, pip, label);
    strip.append(piece);
  }
  group.append(strip);
  return group;
}

function renderExercise(focus = true) {
  const question = exerciseSet[questionIndex];
  const board = quizCards(question.board);
  document.querySelector('#quiz-progress').textContent = `Zadanie ${questionIndex + 1} z ${exerciseSet.length}`;
  quizMeter.max = exerciseSet.length;
  quizMeter.value = questionIndex + 1;
  questionHeading.textContent = question.title;
  const cardArea = document.querySelector('#quiz-cards');
  cardArea.replaceChildren();
  if (question.type !== 'five') {
    cardArea.append(cardBlock('Karty wspólne', board));
    if (question.hand) {
      const name = question.type === 'category' && exerciseSet === extraExercises ? 'Karty znajomego' : 'Twoje karty';
      cardArea.append(cardBlock(name, quizCards(question.hand)));
    }
    if (question.opponent) cardArea.append(cardBlock('Karty rywala', quizCards(question.opponent)));
  }
  document.querySelector('#quiz-instruction').textContent = question.prompt;
  quizSelectionCount.hidden = question.type !== 'five';
  quizSelectionCount.textContent = question.type === 'five' ? 'Zaznacz pięć kart. Wybrano 0 z 5.' : '';
  quizChoices.replaceChildren();
  if (question.type === 'five') {
    quizChoices.append(
      cardBlock('Karty wspólne', board, { selectable: true }),
      cardBlock('Twoje karty', quizCards(question.hand), { selectable: true }),
    );
  } else {
    const choices = question.type === 'compare' ? compareChoices : question.choices;
    choices.forEach((value, index) => {
      const label = document.createElement('label');
      label.className = 'quiz-choice';
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = 'quiz-answer';
      input.value = index;
      label.append(input);
      if (question.type === 'minimum' || question.type === 'improve') {
        const cardIds = quizCards(value);
        const symbols = cardIds.map(cardSymbol).join(' ');
        input.setAttribute('aria-label', `${symbols}, ${cardIds.map(cardName).join(', ')}`);
        label.append(symbols);
      } else {
        label.append(value);
      }
      quizChoices.append(label);
    });
  }
  quizFeedback.hidden = quizNext.hidden = true;
  quizCheck.hidden = false;
  quizCheck.disabled = true;
  if (focus) questionHeading.focus();
}

quizChoices.addEventListener('change', () => {
  const question = exerciseSet[questionIndex];
  const picked = quizChoices.querySelectorAll('input:checked').length;
  quizCheck.disabled = picked !== (question.type === 'five' ? 5 : 1);
  if (question.type === 'five') {
    quizSelectionCount.textContent = `Wybrano ${picked} z 5 kart.`;
    for (const input of quizChoices.querySelectorAll('input')) {
      input.disabled = picked === 5 && !input.checked;
    }
  }
});

quizCheck.addEventListener('click', () => {
  const question = exerciseSet[questionIndex];
  const picked = [...quizChoices.querySelectorAll('input:checked')].map(input => Number(input.value));
  const result = solveExercise(question, question.type === 'five' ? picked : picked[0]);
  if (result.correct) correctCount += 1;
  document.querySelector('#quiz-verdict').textContent = result.correct ? 'Dobra odpowiedź' : 'Tym razem nie';
  document.querySelector('#quiz-explanation').textContent = question.explanation;
  const best = document.querySelector('#quiz-best');
  best.replaceChildren();
  const board = quizCards(question.board);
  if (result.hero) {
    const codes = question.type === 'minimum' ? question.choices[result.answer] : question.hand;
    const hand = [...board, ...quizCards(codes)];
    if (question.type === 'improve') hand.push(...quizCards(question.choices[result.answer]));
    const title = question.type === 'minimum' ? 'Najsłabsza wygrywająca ręka' : 'Najlepsza piątka';
    const unwanted = question.type === 'five' ? picked.filter(card => !result.hero.cards.includes(card)) : [];
    best.append(cardBlock(`${title} — ${quizCategoryNames[quizCategory(result.hero.score)]}`, hand, { best: result.hero, unwanted }));
    if (unwanted.length) {
      const note = document.createElement('p');
      note.textContent = `Niepotrzebnie zaznaczone karty — ${unwanted.map(cardSymbol).join(', ')}.`;
      best.append(note);
    }
  }
  if (result.rival) {
    const title = `Najlepsza piątka rywala — ${quizCategoryNames[quizCategory(result.rival.score)]}`;
    best.append(cardBlock(title, [...board, ...quizCards(question.opponent)], { best: result.rival }));
  }
  for (const input of quizChoices.querySelectorAll('input')) input.disabled = true;
  quizFeedback.hidden = quizNext.hidden = false;
  quizCheck.hidden = true;
  quizNext.textContent = questionIndex + 1 === exerciseSet.length ? 'Pokaż podsumowanie' : 'Dalej';
  quizFeedback.focus();
});

quizNext.addEventListener('click', () => {
  questionIndex += 1;
  if (questionIndex < exerciseSet.length) {
    renderExercise();
  } else {
    document.querySelector('#quiz-score').textContent = `Poprawne odpowiedzi: ${correctCount} z ${exerciseSet.length}.`;
    quizSummary.hidden = false;
    quiz.hidden = true;
    quizExtra.hidden = exerciseSet === extraExercises;
    quizRestart.textContent = exerciseSet === extraExercises ? 'Wróć do głównego quizu' : 'Powtórz quiz';
    document.querySelector('#quiz-summary-title').focus();
  }
});

function startQuiz(questions) {
  exerciseSet = questions;
  questionIndex = correctCount = 0;
  quiz.hidden = false;
  quizSummary.hidden = true;
  renderExercise();
}

quizRestart.addEventListener('click', () => startQuiz(mainExercises));
quizExtra.addEventListener('click', () => startQuiz(extraExercises));
quiz.hidden = false;
renderExercise(false);
