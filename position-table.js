'use strict';

const positionTool = document.querySelector('#position-tool');
const phaseButtons = [...positionTool.querySelectorAll('[data-phase]')];
const seatButtons = [...positionTool.querySelectorAll('[data-seat]')];
const orderList = document.querySelector('#position-order');
const positionNote = document.querySelector('#position-note');
let tablePhase = 'before';
let activeSeat = 'UTG';

function renderPositions() {
  const order = positionOrders[tablePhase];
  for (const button of phaseButtons) {
    button.setAttribute('aria-pressed', button.dataset.phase === tablePhase);
  }
  for (const button of seatButtons) {
    const seat = button.dataset.seat;
    const number = order.indexOf(seat) + 1;
    button.setAttribute('aria-pressed', activeSeat === seat);
    button.setAttribute('aria-label', `${number} ${seat} – ${positionNames[seat]}`);
    button.querySelector('.seat-order').textContent = number;
  }
  orderList.replaceChildren(...order.map(seat => {
    const item = document.createElement('li');
    item.textContent = seat;
    return item;
  }));
  document.querySelector('#seat-name').textContent = `${activeSeat} – ${positionNames[activeSeat]}`;
  document.querySelector('#seat-description').textContent = positionDescription(activeSeat, tablePhase);
  positionNote.textContent = tablePhase === 'before'
    ? 'BB ma ostatnią pierwszą decyzję. Gdy nikt nie podbił, a pozostali aktywni gracze wyrównali, BB może zaczekać albo podbić. Podbicie może sprawić, że kolejka wróci do wcześniejszych pozycji.'
    : 'Zaczyna pierwsza aktywna osoba na lewo od BTN. Zwykle to SB, a po jego pasie może to być BB. BTN działa ostatni, jeśli jest w rozdaniu. Numery pokazują kolejność, gdy grają wszyscy.';
}

for (const button of phaseButtons) {
  button.addEventListener('click', () => {
    tablePhase = button.dataset.phase;
    renderPositions();
  });
}
for (const button of seatButtons) {
  button.addEventListener('click', () => {
    activeSeat = button.dataset.seat;
    renderPositions();
  });
}
renderPositions();
positionTool.hidden = false;
