'use strict';

const movedSections = {
  '#hand-rankings': 'nauka.html#hand-rankings',
  '#learn': 'nauka.html#learn',
  '#basic-rules': 'nauka.html#basic-rules',
  '#probability-calculator': 'kalkulatory.html#probability-calculator',
  '#equity-calculator': 'kalkulatory.html#equity-calculator',
};

const requestedSection = movedSections[window.location.hash];
if (typeof requestedSection === 'string') {
  window.location.replace(requestedSection);
} else if (window.location.pathname.endsWith('/pl.html')) {
  window.location.replace(`index.html${window.location.search}${window.location.hash}`);
}
