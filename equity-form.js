'use strict';

const equityForm = document.querySelector('#equity-form');
const opponentCount = document.querySelector('#opponent-count');
const boardStage = document.querySelector('#board-stage');
const handGroups = [...equityForm.querySelectorAll('[data-hand]')];
const boardGroup = document.querySelector('#equity-board');
const cardSlots = [...equityForm.querySelectorAll('[data-card]')];
const equityResult = document.querySelector('#equity-results');
const equityError = document.querySelector('#equity-error');
const equityCopy = JSON.parse(document.querySelector('#equity-messages').textContent);
const equityLocale = document.documentElement.lang;
const rankSymbols = '23456789TJQKA';
const cardSuits = [['s', '♠'], ['h', '♥'], ['d', '♦'], ['c', '♣']];

function fillCardOptions(select) {
  select.add(new Option(equityCopy.chooseCard, ''));
  cardSuits.forEach(([suit, symbol], suitIndex) => {
    const group = document.createElement('optgroup');
    group.label = equityCopy.suits[suit];
    for (let rankIndex = 12; rankIndex >= 0; rankIndex -= 1) {
      const rank = rankSymbols[rankIndex];
      const name = equityCopy.cardLabel
        .replace('{rank}', equityCopy.ranks[rank] ?? rank)
        .replace('{suit}', equityCopy.suits[suit]);
      const option = new Option(`${rank === 'T' ? '10' : rank}${symbol} · ${name}`, suitIndex * 13 + rankIndex);
      group.append(option);
    }
    select.add(group);
  });
}

function updateEquityForm() {
  handGroups.forEach((group, index) => {
    group.hidden = group.disabled = index > Number(opponentCount.value);
    if (group.hidden) {
      group.querySelectorAll('select').forEach(select => { select.value = ''; });
    }
  });

  const cardsOnBoard = Number(boardStage.value);
  boardGroup.hidden = boardGroup.disabled = cardsOnBoard === 0;
  boardGroup.querySelectorAll('select').forEach((select, index) => {
    select.disabled = select.parentElement.hidden = index >= cardsOnBoard;
    if (select.disabled) select.value = '';
  });

  const active = cardSlots.filter(select => !select.matches(':disabled'));
  const picked = new Set(active.map(select => select.value).filter(Boolean));
  for (const select of active) {
    for (const option of select.options) {
      option.disabled = option.value !== select.value && picked.has(option.value);
    }
  }

  equityResult.hidden = true;
  equityError.textContent = '';
  cardSlots.forEach(select => select.removeAttribute('aria-invalid'));
}

function showEquityError(message, target) {
  equityError.textContent = message;
  target.setAttribute('aria-invalid', 'true');
  target.focus();
}

function showEquity() {
  const activeSlots = cardSlots.filter(select => !select.matches(':disabled'));
  const empty = activeSlots.find(select => !select.value);
  if (empty) {
    const key = boardGroup.contains(empty) ? 'missingBoard' : 'missingHands';
    showEquityError(equityCopy[key], empty);
    return;
  }
  const picked = new Set();
  for (const select of activeSlots) {
    if (picked.has(select.value)) {
      showEquityError(equityCopy.duplicateCard, select);
      return;
    }
    picked.add(select.value);
  }

  const activeHands = handGroups.filter(group => !group.hidden);
  const hands = activeHands.map(group => Array.from(group.querySelectorAll('select'), select => Number(select.value)));
  const board = activeSlots.filter(select => boardGroup.contains(select)).map(select => Number(select.value));
  const result = calculateEquity(hands, board);
  if (result.error) {
    showEquityError(equityCopy[result.error], activeSlots[0]);
    return;
  }

  document.querySelector('#equity-method').textContent = equityCopy[result.estimated ? 'estimated' : 'exact']
    .replace('{count}', new Intl.NumberFormat(equityLocale).format(result.trials));

  const rows = result.rows.map(({ win, tie, equity }, index) => {
    const row = document.createElement('tr');
    const heading = document.createElement('th');
    heading.scope = 'row';
    heading.textContent = activeHands[index].querySelector('legend').textContent;
    row.append(heading);
    [win, tie, equity].forEach(value => {
      const cell = row.insertCell();
      cell.textContent = formatCalculatorPercent(value, equityLocale);
    });
    return row;
  });

  document.querySelector('#equity-rows').replaceChildren(...rows);
  equityResult.hidden = false;
  document.querySelector('#equity-results-title').focus();
}

cardSlots.forEach(fillCardOptions);
opponentCount.disabled = boardStage.disabled = equityForm.querySelector('button').disabled = false;
equityForm.addEventListener('change', updateEquityForm);
equityForm.addEventListener('submit', event => {
  event.preventDefault();
  showEquity();
});
updateEquityForm();
