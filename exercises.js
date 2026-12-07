'use strict';

const quizRanks = '23456789TJQKA';
const quizSuits = 'shdc';
const scoreHand = typeof module === 'undefined' ? rankHoldemHand : require('./equity.js').rankHoldemHand;

function quizCards(codes) {
  return codes ? codes.split(' ').map(code => {
    if (!/^[2-9TJQKA][shdc]$/.test(code)) throw new Error(`Invalid card ${code}`);
    return quizSuits.indexOf(code[1]) * 13 + quizRanks.indexOf(code[0]);
  }) : [];
}

function bestQuizHand(cards, preferred = []) {
  let best = { cards: [], score: -1 };
  const preferredCards = new Set(preferred);
  let bestOverlap = -1;
  function choose(start, selected) {
    if (selected.length === 5) {
      const score = scoreHand(selected);
      const overlap = selected.filter(card => preferredCards.has(card)).length;
      if (score > best.score || (score === best.score && overlap > bestOverlap)) {
        best = { cards: [...selected], score };
        bestOverlap = overlap;
      }
      return;
    }
    const needed = 5 - selected.length;
    for (let index = start; index <= cards.length - needed; index += 1) {
      selected.push(cards[index]);
      choose(index + 1, selected);
      selected.pop();
    }
  }
  choose(0, []);
  return best;
}

function quizCategory(score) {
  const scale = 15 ** 5;
  return score === 8 * scale + 14 * 15 ** 4 ? 9 : Math.floor(score / scale);
}

function solveExercise(question, selection) {
  const board = quizCards(question.board);
  const ownCards = [...board, ...quizCards(question.hand)];
  const hero = question.hand ? bestQuizHand(ownCards, question.type === 'five' ? selection : []) : null;
  const rival = question.opponent ? bestQuizHand([...board, ...quizCards(question.opponent)]) : null;
  let answer;
  let chosenBest = hero;

  switch (question.type) {
    case 'five': {
      const correct = selection?.length === 5
        && new Set(selection).size === 5
        && selection.every(card => ownCards.includes(card))
        && scoreHand(selection) === hero.score;
      return { correct, hero: correct ? { cards: selection, score: hero.score } : hero };
    }
    case 'compare':
      answer = hero.score === rival.score ? 2 : Number(hero.score < rival.score);
      break;
    case 'minimum': {
      const scores = question.choices.map(cards => bestQuizHand([...board, ...quizCards(cards)]));
      answer = scores.reduce((weakest, option, index) => {
        if (option.score <= rival.score) return weakest;
        return weakest === -1 || option.score < scores[weakest].score ? index : weakest;
      }, -1);
      chosenBest = scores[answer];
      break;
    }
    case 'board': {
      const deck = Array.from({ length: 52 }, (_, card) => card).filter(card => !board.includes(card));
      let highest = -1;
      deck.forEach((card, index) => {
        for (const other of deck.slice(index + 1)) highest = Math.max(highest, scoreHand([...board, card, other]));
      });
      answer = question.categories.indexOf(quizCategory(highest));
      break;
    }
    case 'improve':
      answer = question.choices.findIndex(card =>
        quizCategory(scoreHand([...ownCards, ...quizCards(card)])) === question.category);
      chosenBest = bestQuizHand([...ownCards, ...quizCards(question.choices[answer])]);
      break;
    case 'category':
      answer = Number(quizCategory(hero.score) !== question.category);
      break;
    default:
      throw new Error(`Unknown exercise type ${question.type}`);
  }
  return { correct: answer === selection, answer, hero: chosenBest, rival };
}

if (typeof module !== 'undefined') module.exports = { quizCards, quizCategory, bestQuizHand, solveExercise };
