'use strict';

const deckSize = 52;
const preflopSamples = 20000;

function straightHigh(mask) {
  // Aces can also play below a two in A–2–3–4–5.
  if (mask & (1 << 14)) mask |= 1 << 1;
  for (let high = 14; high >= 5; high -= 1) {
    if (((mask >> (high - 4)) & 31) === 31) return high;
  }
  return 0;
}

function packRank(category, kickers) {
  let score = category;
  for (let index = 0; index < 5; index += 1) {
    score = score * 15 + (kickers[index] ?? 0);
  }
  return score;
}

function rankHoldemHand(cards) {
  const counts = Array(15).fill(0);
  const suits = [[], [], [], []];
  let mask = 0;
  for (const card of cards) {
    const rank = card % 13 + 2;
    counts[rank] += 1;
    suits[Math.floor(card / 13)].push(rank);
    mask |= 1 << rank;
  }

  const flush = suits.find(ranks => ranks.length >= 5);
  if (flush) {
    const high = straightHigh(flush.reduce((bits, rank) => bits | (1 << rank), 0));
    if (high) return packRank(8, [high]);
  }

  const ranks = [];
  const pairs = [];
  const trips = [];
  let quads = 0;
  for (let rank = 14; rank >= 2; rank -= 1) {
    if (counts[rank]) ranks.push(rank);
    if (counts[rank] >= 2) pairs.push(rank);
    if (counts[rank] >= 3) trips.push(rank);
    if (counts[rank] === 4) quads = rank;
  }

  if (quads) return packRank(7, [quads, ranks.find(rank => rank !== quads)]);
  if (trips.length) {
    const pair = pairs.find(rank => rank !== trips[0]);
    if (pair) return packRank(6, [trips[0], pair]);
  }
  if (flush) return packRank(5, flush.sort((a, b) => b - a));
  const high = straightHigh(mask);
  if (high) return packRank(4, [high]);
  if (trips.length) return packRank(3, [trips[0], ...ranks.filter(rank => rank !== trips[0]).slice(0, 2)]);
  if (pairs.length >= 2) {
    const [first, second] = pairs;
    return packRank(2, [first, second, ranks.find(rank => rank !== first && rank !== second)]);
  }
  if (pairs.length) return packRank(1, [pairs[0], ...ranks.filter(rank => rank !== pairs[0]).slice(0, 3)]);
  return packRank(0, ranks);
}

function calculateEquity(hands, board, random = Math.random) {
  if (hands.length < 2 || hands.length > 4 || hands.some(hand => hand.length !== 2)) {
    return { error: 'missingHands' };
  }
  if (![0, 3, 4, 5].includes(board.length)) return { error: 'missingBoard' };
  const known = [...hands.flat(), ...board];
  if (known.some(card => !Number.isInteger(card) || card < 0 || card >= deckSize)) {
    return { error: 'invalidCard' };
  }
  const used = new Set(known);
  if (used.size !== known.length) return { error: 'duplicateCard' };

  const deck = Array.from({ length: deckSize }, (_, card) => card).filter(card => !used.has(card));
  const totals = hands.map(() => ({ win: 0, tie: 0, share: 0 }));
  let trials = 0;

  function record(runout) {
    const scores = hands.map(hand => rankHoldemHand([...hand, ...board, ...runout]));
    const best = Math.max(...scores);
    const winners = scores.filter(score => score === best).length;
    scores.forEach((score, index) => {
      if (score !== best) return;
      const total = totals[index];
      if (winners === 1) total.win += 1;
      else total.tie += 1;
      total.share += 1 / winners;
    });
    trials += 1;
  }

  function enumerate(start, runout) {
    const needed = 5 - board.length - runout.length;
    if (needed === 0) {
      record(runout);
      return;
    }
    for (let index = start; index <= deck.length - needed; index += 1) {
      runout.push(deck[index]);
      enumerate(index + 1, runout);
      runout.pop();
    }
  }

  const estimated = board.length === 0;
  if (estimated) {
    for (let sample = 0; sample < preflopSamples; sample += 1) {
      // Partial Fisher–Yates samples five distinct cards. Each trial starts from the same deck.
      const shuffled = deck.slice();
      for (let index = 0; index < 5; index += 1) {
        const pick = index + Math.floor(random() * (shuffled.length - index));
        [shuffled[index], shuffled[pick]] = [shuffled[pick], shuffled[index]];
      }
      record(shuffled.slice(0, 5));
    }
  } else {
    enumerate(0, []);
  }

  return {
    estimated,
    trials,
    rows: totals.map(({ win, tie, share }) => ({ win: win / trials, tie: tie / trials, equity: share / trials })),
  };
}

if (typeof module !== 'undefined') {
  module.exports = { calculateEquity, rankHoldemHand };
}
