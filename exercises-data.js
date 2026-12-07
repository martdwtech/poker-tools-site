'use strict';

const mainExercises = [
  {
    type: 'five', title: 'Ułóż najlepszą piątkę',
    prompt: 'Masz trzy asy. Które dwie karty najlepiej je uzupełniają?',
    board: 'Ah 9c 7d 4s 2c', hand: 'As Ad',
    explanation: 'Do trzech asów dobierasz dwie najwyższe pozostałe karty, dziewiątkę i siódemkę.',
  },
  {
    type: 'category', title: 'Czy to już kolor?',
    prompt: 'Widzisz pięć czerwonych kart. Czy masz kolor?',
    board: '2h 4h 7h 9h Js', hand: 'As Kd',
    choices: ['Tak, bo jest pięć czerwonych kart', 'Nie, bo żaden kolor nie ma pięciu kart'],
    category: 5,
    explanation: 'Cztery kiery i jedno karo nie tworzą koloru, bo potrzeba pięciu kart z tym samym symbolem.',
  },
  {
    type: 'board', title: 'Czytaj stół',
    prompt: 'Jaki najsilniejszy układ można ułożyć z tego stołu i dwóch kart własnych?',
    board: 'As Ks Qs Js 2d',
    choices: ['Strit', 'Kolor', 'Poker królewski'], categories: [4, 5, 9],
    explanation: 'Gracz z 10♠ może ułożyć pokera królewskiego od dziesiątki do asa.',
  },
  {
    type: 'five', title: 'As na dole strita',
    prompt: 'Zaznacz najlepszą piątkę. Którą rolę pełni tu as?',
    board: '3c 4d 5h Qs Kd', hand: 'As 2h',
    explanation: 'As może być najniższą kartą strita A–2–3–4–5.',
  },
  {
    type: 'compare', title: 'Kicker decyduje',
    prompt: 'Obaj macie parę asów. Kto wygrywa?',
    board: 'As 7c 6d 3h 2s', hand: 'Ah Kd', opponent: 'Ad Qc',
    explanation: 'Twój król mieści się w najlepszej piątce i bije damę rywala jako najwyższa karta dodatkowa.',
  },
  {
    type: 'compare', title: 'Remis czy wygrana?',
    prompt: 'Na stole jest pięć pików. Jak kończy się rozdanie?',
    board: 'As Ks Qs Js Ts', hand: '2h 3h', opponent: '4d 5d',
    explanation: 'Obaj gracze używają pięciu kart wspólnych i dzielą pulę za tego samego pokera królewskiego.',
  },
  {
    type: 'minimum', title: 'Jaka minimalna ręka wygrywa?',
    prompt: 'Wybierz najsłabszą z podanych rąk, która pokona rywala.',
    board: 'As 9c 7d 4h 2s', opponent: 'Ah Jc',
    choices: ['9h 9d', 'Ac Tc', 'Ad Kc', '2h 2d'],
    explanation: 'Para asów z królem wystarczy, by pokonać parę asów z waletem, a obie trójki są od niej silniejsze.',
  },
  {
    type: 'five', title: 'Różne karty, ten sam układ',
    prompt: 'Zaznacz najlepszą piątkę. Niektóre wartości występują dwa razy.',
    board: 'As Kc Kd Qs Jd', hand: 'Qh Tc',
    explanation: 'Najlepszy jest strit od dziesiątki do asa i nie ma znaczenia, którego króla ani której damy użyjesz.',
  },
  {
    type: 'compare', title: 'Kicker spoza najlepszej piątki',
    prompt: 'Masz dziewiątkę, rywal ma siódemkę. Czy to rozstrzyga?',
    board: 'As Ad Kc Qh Jh', hand: '9s 8s', opponent: '7d 6d',
    explanation: 'Obaj używacie pary asów z królem, damą i waletem ze stołu, więc ręce remisują.',
  },
  {
    type: 'minimum', title: 'Pokonaj kolor z asem',
    prompt: 'Rywal ma kolor z asem. Która z podanych rąk jest najsłabszą, która go pokona?',
    board: '5h 6h 7h Kc 2d', opponent: 'Ah Jh',
    choices: ['8h 9h', '3h 4h', 'Kh Qh', 'Ks Kd'],
    explanation: 'Poker do siódemki pokonuje kolor z asem, a jedyną inną wygrywającą opcją jest mocniejszy poker do dziewiątki.',
  },
];

const extraExercises = [
  {
    type: 'improve', title: 'Co poprawia rękę? (trudniejsze)',
    prompt: 'Po flopie brakuje Ci jednego kiera do koloru. Która karta na turnie go skompletuje?',
    board: '2h 7h 9c', hand: 'Ah Kh', choices: ['Jc', 'Jh', '2s'], category: 5,
    explanation: 'J♥ daje piątego kiera i kompletujesz kolor, ale sam kolor nie gwarantuje wygranej.',
  },
  {
    type: 'compare', title: 'Znajdź błąd',
    prompt: 'Ktoś mówi, że skoro na stole są dwie pary, każdy musi ich użyć. Kto faktycznie wygrywa?',
    board: '2s 2h 7c 7d As', hand: 'Kd Kh', opponent: 'Qd Qh',
    explanation: 'Używasz pary króli zamiast dwójek, a Twoje dwie pary z królami biją dwie pary rywala z damami.',
  },
  {
    type: 'category', title: 'Rozdanie u znajomych',
    prompt: 'Znajomy mówi, że ma strita. Sprawdź jego karty i stół.',
    board: '8d 7s 5c Qh 2d', hand: 'Ts 9h',
    choices: ['Ma strita', 'Ma tylko cztery kolejne wartości'], category: 4,
    explanation: 'Ma 7–8–9–10, ale do strita potrzeba jeszcze szóstki albo waleta.',
  },
];

if (typeof module !== 'undefined') module.exports = { mainExercises, extraExercises };
