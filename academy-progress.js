'use strict';

const academyStorageKey = 'firstflop-academy-v1';

function emptyAcademyProgress() {
  return { last: '', bookmarks: [], lessons: {} };
}

function readAcademyProgress(storage) {
  try {
    const raw = JSON.parse(storage.getItem(academyStorageKey));
    if (!raw || typeof raw !== 'object') return { progress: emptyAcademyProgress(), available: true };
    const validId = id => typeof id === 'string' && /^[a-z][a-z-]+$/.test(id);
    const progress = emptyAcademyProgress();
    progress.last = validId(raw.last) ? raw.last : '';
    progress.bookmarks = Array.isArray(raw.bookmarks) ? [...new Set(raw.bookmarks.filter(validId))] : [];
    for (const [id, value] of Object.entries(raw.lessons ?? {})) {
      if (!validId(id) || !value || typeof value !== 'object') continue;
      const answers = Object.fromEntries(Object.entries(value.answers ?? {}).filter(([question, answer]) =>
        /^\d+$/.test(question) && Number.isInteger(answer) && answer >= 0 && answer <= 2));
      progress.lessons[id] = { answers, completed: value.completed === true,
        best: Number.isInteger(value.best) && value.best >= 0 ? value.best : 0 };
    }
    return { progress, available: true };
  } catch (error) {
    return { progress: emptyAcademyProgress(), available: error instanceof SyntaxError };
  }
}

function saveAcademyProgress(storage, progress) {
  try {
    storage.setItem(academyStorageKey, JSON.stringify(progress));
    return true;
  } catch {
    return false;
  }
}

function academyQuizScore(answers, solutions) {
  const answered = solutions.filter((_, index) => Object.hasOwn(answers, index)).length;
  const correct = solutions.filter((solution, index) => answers[index] === solution).length;
  return { answered, correct, total: solutions.length };
}

if (typeof module !== 'undefined') {
  module.exports = { emptyAcademyProgress, readAcademyProgress, saveAcademyProgress, academyQuizScore };
}
