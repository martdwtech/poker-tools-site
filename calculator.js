'use strict';

const form = document.querySelector('#outs-form');
const button = form.querySelector('button');
const inputs = [...form.querySelectorAll('input')];
const resultValue = document.querySelector('#result-value');
const resultDetail = document.querySelector('#result-detail');
const messages = JSON.parse(document.querySelector('#calculator-messages').textContent);
const locale = document.documentElement.lang;

function setFieldError(input, message) {
  const error = document.getElementById(input.getAttribute('aria-describedby'));
  if (message) {
    input.setAttribute('aria-invalid', 'true');
  } else {
    input.removeAttribute('aria-invalid');
  }
  error.hidden = !message;
  error.textContent = message || '';
}

function showResult() {
  const values = Object.fromEntries(inputs.map(input => [input.name, input.valueAsNumber]));
  const { probability, errors } = calculateOutsProbability(values);

  for (const input of inputs) {
    setFieldError(input, messages[errors?.[input.name]]);
  }

  if (errors) {
    resultValue.textContent = '—';
    resultDetail.textContent = messages.correctInputs;
    inputs.find(input => errors[input.name]).focus();
    return;
  }

  resultValue.textContent = formatCalculatorPercent(probability, locale);
  const scope = [messages.noDraw, messages.nextCard, messages.twoCards][values.draws];
  resultDetail.textContent = scope ?? messages.severalCards.replace('{count}', values.draws);
}

form.addEventListener('submit', event => {
  event.preventDefault();
  showResult();
});

form.addEventListener('input', () => {
  for (const input of inputs) {
    setFieldError(input);
  }
  resultValue.textContent = '—';
  resultDetail.textContent = messages.recalculate;
});

showResult();
button.disabled = false;
