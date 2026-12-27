'use strict';

const scenes = [
  {
    id: 'ogretmen',
    title: 'Öğretmen',
    context: 'Masal sınıfta söz almak için elini kaldırıyor.',
    alt: 'Masal sırasında elini kaldırıyor. Öğretmeni ona bakıyor.',
    words: ['Öğretmenim,', 'söz', 'alabilir', 'miyim?'],
    order: [3, 0, 2, 1],
    reply: 'Tabii Masal, seni dinliyorum.'
  },
  {
    id: 'mudur',
    title: 'Okul müdürü',
    context: 'Masal müdürün odasının kapısında. İçeri girmek için izin istiyor.',
    alt: 'Masal açık kapının önünde okul müdürüyle konuşuyor.',
    words: ['Müdürüm,', 'içeri', 'girebilir', 'miyim?'],
    order: [2, 0, 3, 1],
    reply: 'Elbette, buyur Masal.'
  },
  {
    id: 'kantin',
    title: 'Kantinci',
    context: 'Masal kantinden su almak istiyor.',
    alt: 'Masal kantin tezgâhında su şişesi tutan kantinciyle konuşuyor.',
    words: ['Ayşe', 'abla,', 'su', 'alabilir', 'miyim?'],
    order: [3, 2, 0, 4, 1],
    reply: 'Tabii, işte suyun.'
  },
  {
    id: 'temizlik',
    title: 'Temizlik görevlisi',
    context: 'Masal elindeki çöpü nereye atacağını soruyor.',
    alt: 'Masal elinde buruşuk bir kâğıt tutuyor. Temizlik görevlisi çöp kutusunu gösteriyor.',
    words: ['Çöpü', 'nereye', 'atabilirim?'],
    order: [1, 2, 0],
    reply: 'Çöpü şu kutuya atabilirsin.'
  },
  {
    id: 'arkadas',
    title: 'Arkadaş',
    context: 'Masal bahçede arkadaşıyla oyun oynamak istiyor.',
    alt: 'Masal okul bahçesinde elinde top tutan arkadaşıyla konuşuyor.',
    words: ['Benimle', 'oynar', 'mısın?'],
    order: [2, 0, 1],
    reply: 'Evet, hadi top oynayalım!'
  }
];

const sceneNav = document.querySelector('#scene-nav');
const play = document.querySelector('#play');
const exercise = document.querySelector('.exercise');
const finish = document.querySelector('#finish');
const finishTitle = document.querySelector('#finish-title');
const sceneTitle = document.querySelector('#scene-title');
const sceneImage = document.querySelector('#scene-image');
const sceneContext = document.querySelector('#scene-context');
const wordBank = document.querySelector('#word-bank');
const wordArea = document.querySelector('#word-area');
const sentenceWords = document.querySelector('#sentence-words');
const studentLine = document.querySelector('#student-line');
const reply = document.querySelector('#reply');
const replySpeaker = document.querySelector('#reply-speaker');
const replyLine = document.querySelector('#reply-line');
const progress = document.querySelector('#progress');
const progressLabel = document.querySelector('#progress-label');
const feedback = document.querySelector('#feedback');
const retry = document.querySelector('#retry');
const check = document.querySelector('#check');
const next = document.querySelector('#next');

const effects = {
  word: new Audio('sozcukler/klik.wav'),
  correct: new Audio('sozcukler/dogru.wav'),
  incorrect: new Audio('sozcukler/yanlis.wav'),
  finish: new Audio('sozcukler/alkis.wav')
};
Object.values(effects).forEach(effect => { effect.preload = 'auto'; });

function playEffect(effect) {
  effect.currentTime = 0;
  effect.play().catch(() => {});
}

let current = 0;
let finished = false;
let rounds = newRounds();

function newRounds() {
  return scenes.map(() => ({ placed: [], solved: false, tried: false }));
}

function makeStep(scene, index) {
  const button = document.createElement('button');
  button.className = 'scene-button';
  button.type = 'button';
  button.setAttribute('aria-controls', 'play');
  const badge = document.createElement('span');
  badge.className = 'step-number';
  badge.setAttribute('aria-hidden', 'true');
  button.append(badge, document.createTextNode(scene.title));
  button.addEventListener('click', () => openScene(index));
  return button;
}

const stepButtons = scenes.map(makeStep);
sceneNav.append(...stepButtons);

function setFeedback(text = '', tone = '') {
  feedback.textContent = text;
  feedback.dataset.tone = tone;
}

function updateProgress() {
  const count = rounds.filter(round => round.solved).length;
  progress.value = count;
  progressLabel.textContent = `${count} / ${scenes.length} tamamlandı`;
  stepButtons.forEach((button, index) => {
    const solved = rounds[index].solved;
    button.dataset.done = String(solved);
    button.firstElementChild.textContent = solved ? '✓' : String(index + 1);
    button.setAttribute('aria-label', solved ? scenes[index].title + ', tamamlandı' : scenes[index].title);
    if (!finished && index === current) button.setAttribute('aria-current', 'step');
    else button.removeAttribute('aria-current');
  });
}

function makeWord(word, id, move, placed = false) {
  const button = document.createElement('button');
  button.className = placed ? 'word placed' : 'word';
  button.type = 'button';
  button.dataset.word = id;
  button.textContent = word;
  if (placed) button.setAttribute('aria-label', word + ' — cümleden çıkar');
  button.addEventListener('click', move);
  return button;
}

function renderWords() {
  const scene = scenes[current];
  const round = rounds[current];
  const placed = round.placed.map((id, position) => makeWord(scene.words[id], id, () => {
    round.placed.splice(position, 1);
    round.tried = false;
    renderWords();
    wordBank.querySelector(`[data-word="${id}"]`).focus();
  }, true));
  while (placed.length < scene.words.length) {
    const slot = document.createElement('span');
    slot.className = 'word-slot';
    slot.setAttribute('aria-hidden', 'true');
    placed.push(slot);
  }
  sentenceWords.replaceChildren(...placed);
  const tiles = scene.order.map(id => {
    const tile = makeWord(scene.words[id], id, () => {
      round.placed.push(id);
      playEffect(effects.word);
      round.tried = false;
      renderWords();
      (wordBank.querySelector('button:not(:disabled)') ?? check).focus();
    });
    tile.disabled = round.placed.includes(id);
    return tile;
  });
  wordBank.replaceChildren(...tiles);
  retry.disabled = round.placed.length === 0;
  check.disabled = round.placed.length !== scene.words.length;
  exercise.dataset.error = String(round.tried);
  setFeedback(round.tried ? 'Sıralama doğru değil. Yeniden gözden geçir.' : '', round.tried ? 'retry' : '');
}

function renderRound() {
  const scene = scenes[current];
  const round = rounds[current];
  const solved = round.solved;
  exercise.dataset.solved = String(solved);
  exercise.dataset.error = 'false';
  sentenceWords.hidden = solved;
  wordArea.hidden = solved;
  studentLine.hidden = !solved;
  reply.hidden = !solved;
  retry.hidden = solved;
  check.hidden = solved;
  next.hidden = !solved;

  if (solved) {
    studentLine.textContent = scene.words.join(' ');
    replySpeaker.textContent = scene.title;
    replyLine.textContent = scene.reply;
    next.textContent = rounds.every(item => item.solved) ? 'Oyunu bitir' : 'Sonraki konuşma';
    setFeedback('Doğru! Konuşmayı tamamladın.', 'good');
  } else {
    renderWords();
  }
  updateProgress();
}

function openScene(index, moveFocus = true) {
  if (finished) effects.finish.pause();
  current = index;
  finished = false;
  const scene = scenes[index];
  sceneImage.src = `sozcukler/${scene.id}.webp`;
  sceneImage.alt = scene.alt;
  sceneTitle.textContent = scene.title;
  sceneContext.textContent = scene.context;
  finish.hidden = true;
  play.hidden = false;
  renderRound();
  if (moveFocus) sceneTitle.focus();
}

retry.addEventListener('click', () => {
  rounds[current].placed = [];
  rounds[current].tried = false;
  renderWords();
  wordBank.querySelector('button').focus();
});

check.addEventListener('click', () => {
  const round = rounds[current];
  if (round.placed.length !== scenes[current].words.length) return;
  if (!round.placed.every((word, index) => word === index)) {
    round.tried = true;
    playEffect(effects.incorrect);
    renderWords();
    return;
  }
  round.solved = true;
  playEffect(effects.correct);
  renderRound();
  next.focus();
});

next.addEventListener('click', () => {
  // Unfinished scenes after this one take priority, then the list wraps.
  for (let offset = 1; offset < scenes.length; offset++) {
    const index = (current + offset) % scenes.length;
    if (!rounds[index].solved) {
      openScene(index);
      return;
    }
  }
  finished = true;
  play.hidden = true;
  finish.hidden = false;
  playEffect(effects.finish);
  updateProgress();
  finishTitle.focus();
});

document.querySelector('#restart').addEventListener('click', () => {
  rounds = newRounds();
  openScene(0);
});

openScene(0, false);
