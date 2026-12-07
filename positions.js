'use strict';

const positionNames = {
  UTG: 'pierwsza pozycja',
  'HJ/MP': 'pozycja środkowa',
  CO: 'miejsce przed rozdającym',
  BTN: 'znacznik rozdającego',
  SB: 'mała ciemna',
  BB: 'duża ciemna',
};

const positionSeats = {
  UTG: 'Siedzisz tuż za dużą ciemną.',
  'HJ/MP': 'Siedzisz między UTG a CO.',
  CO: 'Siedzisz tuż przed znacznikiem rozdającego.',
  BTN: 'Masz znacznik rozdającego i siedzisz tuż przed małą ciemną.',
  SB: 'Siedzisz tuż za znacznikiem rozdającego i wpłacasz małą ciemną.',
  BB: 'Siedzisz za małą ciemną i wpłacasz dużą ciemną.',
};

const positionOrders = {
  before: ['UTG', 'HJ/MP', 'CO', 'BTN', 'SB', 'BB'],
  after: ['SB', 'BB', 'UTG', 'HJ/MP', 'CO', 'BTN'],
};

function positionDescription(seat, phase) {
  const order = positionOrders[phase];
  const earlier = order.slice(0, order.indexOf(seat));
  const lead = phase === 'before' ? 'Przed flopem' : 'Po flopie';
  if (!earlier.length) return `${positionSeats[seat]} ${lead} zaczynasz i nie widzisz jeszcze żadnej decyzji w tej rundzie.`;
  const decisions = phase === 'after' ? 'aktywnych graczy na wcześniejszych miejscach' : 'graczy na wcześniejszych miejscach';
  const timing = earlier.length === 5 ? 'zamykasz pierwszą kolejkę' : `masz numer ${earlier.length + 1} w zwykłej kolejności`;
  return `${positionSeats[seat]} ${lead} ${timing}. Przed swoją decyzją widzisz ruchy ${decisions} (${earlier.join(', ')}).`;
}

if (typeof module !== 'undefined') module.exports = { positionOrders, positionDescription };
