'use strict';

function calculateOutsProbability({ outs, remaining, draws }) {
  const errors = {};

  for (const [field, value] of Object.entries({ outs, remaining, draws })) {
    if (!Number.isInteger(value) || value < 0 || value > 52) {
      errors[field] = 'wholeNumber';
    }
  }

  if (!errors.remaining && !errors.outs && outs > remaining) {
    errors.outs = 'tooManyOuts';
  }
  if (!errors.remaining && !errors.draws && draws > remaining) {
    errors.draws = 'tooManyDraws';
  }
  if (Object.keys(errors).length > 0) {
    return { errors };
  }

  if (draws > remaining - outs) {
    return { probability: 1 };
  }

  let missProbability = 1;
  for (let drawn = 0; drawn < draws; drawn += 1) {
    missProbability *= (remaining - outs - drawn) / (remaining - drawn);
  }

  return { probability: 1 - missProbability };
}

function formatCalculatorPercent(value, locale) {
  const formatter = new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 2 });
  const rounded = formatter.format(value);
  if (value > 0 && rounded === formatter.format(0)) return `< ${formatter.format(0.0001)}`;
  if (value < 1 && rounded === formatter.format(1)) return `> ${formatter.format(0.9999)}`;
  return rounded;
}

if (typeof module !== 'undefined') {
  module.exports = { calculateOutsProbability, formatCalculatorPercent };
}
