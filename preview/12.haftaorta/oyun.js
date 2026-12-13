'use strict';

const cases = [
  {
    title: 'Öğretmen gelir, bir öğrenci oturur.',
    choices: ['Oturmaya devam etmeli.', 'Ayağa kalkmalı.', 'Sınıftan çıkmalı.'],
    answer: 1, hint: 'Öğretmen sınıfa girdiğinde öğrenciler onu nasıl karşılar?',
    result: 'Öğrenci ayağa kalktı.', rule: 'Öğretmen gelince ayağa kalkmak', pin: [15, 43], art: 'ayaga-kalk'
  },
  {
    title: 'Bir öğrenci izinsiz konuşur.',
    choices: ['Parmak kaldırmalı.', 'Daha yüksek sesle konuşmalı.', 'Arkadaşının sözünü kesmeli.'],
    answer: 0, hint: 'Söz almak için önce öğretmenine bir işaret vermeli.',
    result: 'Öğrenci söz almak için parmak kaldırdı.', rule: 'Konuşmadan önce parmak kaldırmak', pin: [30, 35], art: 'parmak-kaldir'
  },
  {
    title: 'Tahta kirli kalır.',
    choices: ['Nöbetçi öğrenci tahtaya resim çizmeli.', 'Nöbetçi öğrenci tahtayı böyle bırakmalı.', 'Nöbetçi öğrenci tahtayı silmeli.'],
    answer: 2, hint: 'Nöbetçi öğrenci tahtayı bir sonraki derse hazırlamalı.',
    result: 'Nöbetçi öğrenci tahtayı sildi.', rule: 'Nöbetçi öğrencinin tahtayı silmesi', pin: [54, 19], art: 'tahtayi-sil'
  },
  {
    title: 'Bir öğrenci yere çöp atar.',
    choices: ['Çöpü sıranın altında bırakmalı.', 'Çöpleri çöp kutusuna atmalı.', 'Çöpü arkadaşının sırasına koymalı.'],
    answer: 1, hint: 'Çöpün yakınındaki kutuya dikkat et.',
    result: 'Öğrenci yerdeki çöpü çöp kutusuna attı.', rule: 'Çöpleri çöp kutusuna atmak', pin: [82, 55], art: 'copu-at'
  },
  {
    title: 'Bir öğrenci ödevini yapmaz.',
    choices: ['Ödevini evde unutmalı.', 'Ödevini bir arkadaşına yaptırmalı.', 'Ödevini zamanında yapmalı.'],
    answer: 2, hint: 'Ödevini kendisi yapmalı. Peki ne zaman?',
    result: 'Öğrenci ödevini tamamladı.', rule: 'Ödevini zamanında yapmak', pin: [28, 77], art: 'odevini-yap'
  },
  {
    title: 'Sınıftaki sıralar dağınıktır.',
    choices: ['Sınıfı düzenli tutmalı.', 'Sıraları daha da dağıtmalı.', 'Sıraları kapının önüne koymalı.'],
    answer: 0, hint: 'Herkesin sırasına rahatça geçebilmesi için ne yapmalı?',
    result: 'Öğrenci sıraları düzeltti.', rule: 'Sınıfı düzenli tutmak', pin: [72, 71], art: 'siralari-duzelt'
  }
];

const byId = id => document.getElementById(id);
const icon = name => '<svg aria-hidden="true"><use href="#' + name + '"/></svg>';
const game = byId('game');
const title = byId('case-title');
const feedback = byId('feedback');
const answers = byId('answers');
const advance = byId('advance');
const collection = byId('tokens');
const reflection = byId('reflection');
const completion = byId('completion');
const schoolForm = byId('school-form');
const schoolFeedback = byId('school-feedback');
const soundButton = byId('sound');
const classroom = createClassroom(byId);
const reader = createReader(byId);
const gameScreen = byId('game-screen');
const bookScreen = byId('book-screen');
const gameTab = byId('show-game');
const bookTab = byId('show-book');
const audio = new Audio();
const audioFiles = {
  clue: 'sesler/ipucu.wav',
  correct: 'sesler/dogru.wav',
  retry: 'sesler/tekrar.wav',
  finish: 'sesler/tamamlandi.wav'
};

const solved = new Set();
const tried = cases.map(() => new Set());
let selected = -1;
let muted = readSoundSetting();
let bookTimer;

function readSoundSetting() {
  try {
    return localStorage.getItem('kural-dedektifi-sessiz') === 'true';
  } catch {
    return false;
  }
}

function playSound(key) {
  if (muted) return;
  audio.pause();
  audio.src = audioFiles[key];
  audio.play().catch(() => {});
}

function updateSoundButton() {
  soundButton.setAttribute('aria-pressed', String(!muted));
  soundButton.querySelector('span').textContent = muted ? 'Ses kapalı' : 'Ses açık';
  soundButton.querySelector('use').setAttribute('href', muted ? '#sound-off' : '#sound-on');
}

soundButton.addEventListener('click', () => {
  muted = !muted;
  updateSoundButton();
  if (muted) audio.pause();
  else playSound('clue');
  try {
    localStorage.setItem('kural-dedektifi-sessiz', String(muted));
  } catch {
    // The setting still applies during this visit.
  }
});

const pins = cases.map((item, index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'pin';
  button.style.setProperty('--x', item.pin[0] + '%');
  button.style.setProperty('--y', item.pin[1] + '%');
  button.addEventListener('click', () => selectCase(index));
  byId('pins').append(button);
  return button;
});

const tokens = cases.map(() => {
  const token = document.createElement('span');
  token.className = 'token';
  token.innerHTML = icon('lupe');
  collection.append(token);
  return token;
});

function updatePins() {
  pins.forEach((button, index) => {
    const complete = solved.has(index);
    button.classList.toggle('solved', complete);
    button.setAttribute('aria-pressed', String(index === selected));
    button.setAttribute('aria-label', 'İpucu ' + (index + 1) + ': ' + cases[index].title + (complete ? ' Tamamlandı.' : ''));
    button.innerHTML = icon(complete ? 'tick' : 'lupe') + (index + 1);
  });
}

function setFeedback(message, isRetry = false) {
  feedback.classList.toggle('retry', isRetry);
  feedback.textContent = message;
}

function setAdvance(label) {
  advance.hidden = !label;
  if (label) advance.innerHTML = label + ' ' + icon('arrow');
}

function updateScore() {
  byId('score').textContent = solved.size + ' / ' + cases.length;
  tokens.forEach((token, index) => token.classList.toggle('earned', index < solved.size));
}

function renderCase(animate = false) {
  const item = cases[selected];
  byId('case-art').hidden = Boolean(item);
  updatePins();
  classroom.show(item, solved.has(selected), animate);
  answers.replaceChildren();
  setFeedback('');
  if (!item) {
    byId('case-label').textContent = 'Kural Dedektifi';
    title.textContent = 'Bir ipucu seç';
    byId('case-question').textContent = 'Sınıftaki numaralı büyüteçlerden birine dokun.';
    setAdvance(solved.size === cases.length ? 'Son aşamaya geç' : solved.size ? 'Sıradaki ipucunu incele' : 'İlk ipucunu incele');
    return;
  }

  const complete = solved.has(selected);
  byId('case-label').textContent = 'İpucu ' + (selected + 1) + ' / ' + cases.length;
  title.textContent = item.title;
  byId('case-question').textContent = complete ? 'Doğru davranış' : 'Ne yapmalı?';
  item.choices.forEach((label, option) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'choice';
    const letter = document.createElement('span');
    letter.className = 'choice-letter';
    letter.setAttribute('aria-hidden', 'true');
    letter.textContent = String.fromCharCode(65 + option);
    button.append(letter, label);

    if (complete && option === item.answer) {
      button.classList.add('correct');
      letter.innerHTML = icon('tick');
    } else if (tried[selected].has(option)) {
      button.classList.add('wrong');
    }
    button.disabled = complete || tried[selected].has(option);
    button.addEventListener('click', () => checkAnswer(option, button));
    answers.append(button);
  });

  if (complete) setFeedback(item.result);
  setAdvance(solved.size === cases.length ? 'Son aşamaya geç' : complete ? 'Sonraki ipucuna geç' : '');
}

function selectCase(index) {
  if (selected === index) {
    title.focus({ preventScroll: true });
    return;
  }
  selected = index;
  renderCase();
  title.focus({ preventScroll: true });
  playSound('clue');
}

byId('map-back').addEventListener('click', () => {
  const previous = selected;
  selected = -1;
  renderCase();
  pins[previous]?.focus({ preventScroll: true });
});

function checkAnswer(option, button) {
  const item = cases[selected];
  if (solved.has(selected) || tried[selected].has(option)) return;
  if (option !== item.answer) {
    tried[selected].add(option);
    button.classList.add('wrong');
    button.disabled = true;
    setFeedback('Tekrar dene. ' + item.hint, true);
    const nextChoice = button.nextElementSibling;
    if (nextChoice && !nextChoice.disabled) nextChoice.focus({ preventScroll: true });
    else answers.querySelector('button:not(:disabled)').focus({ preventScroll: true });
    playSound('retry');
    return;
  }

  solved.add(selected);
  updateScore();
  tokens[solved.size - 1].classList.add('pop');
  renderCase(true);
  setFeedback(item.result + ' Bir büyüteç kazandın!');
  advance.focus({ preventScroll: true });
  playSound('correct');
}

advance.addEventListener('click', () => {
  if (solved.size === cases.length) {
    classroom.stop();
    game.hidden = true;
    reflection.hidden = false;
    byId('reflection-title').focus({ preventScroll: true });
    return;
  }

  const order = cases.map((_, offset) => (selected + 1 + offset) % cases.length);
  const next = order.find(index => !solved.has(index));
  selectCase(next);
});

const ruleRows = cases.map((item, index) => {
  const row = document.createElement('div');
  row.className = 'rule';
  const title = document.createElement('span');
  title.id = 'rule-' + index;
  title.className = 'rule-title';
  title.textContent = item.rule;
  const choices = document.createElement('div');
  choices.className = 'rule-options';
  choices.setAttribute('role', 'radiogroup');
  choices.setAttribute('aria-labelledby', title.id);
  for (const response of ['Evet', 'Hayır', 'Bilmiyorum']) {
    const label = document.createElement('label');
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = title.id;
    input.value = response;
    label.append(input, response);
    choices.append(label);
  }
  row.append(title, choices);
  byId('school-rules').append(row);
  return row;
});

schoolForm.addEventListener('change', event => {
  event.target.closest('.rule').classList.remove('needs-answer');
  schoolFeedback.textContent = '';
});

schoolForm.addEventListener('submit', event => {
  event.preventDefault();
  const unanswered = ruleRows.filter(row => !row.querySelector('input:checked'));
  if (unanswered.length) {
    unanswered.forEach(row => row.classList.add('needs-answer'));
    schoolFeedback.textContent = 'Her kural için bir seçenek işaretle.';
    unanswered[0].querySelector('input').focus({ preventScroll: true });
    return;
  }

  reflection.hidden = true;
  completion.hidden = false;
  byId('completion-title').focus({ preventScroll: true });
  playSound('finish');
  bookTimer = setTimeout(showBook, 3800);
});

function showBook() {
  clearTimeout(bookTimer);
  audio.pause();
  gameScreen.hidden = true;
  bookScreen.hidden = false;
  byId('game-tools').inert = true;
  byId('game-tools').classList.add('inactive');
  gameTab.setAttribute('aria-pressed', 'false');
  bookTab.setAttribute('aria-pressed', 'true');
  reader.open();
  byId('book-title').focus({ preventScroll: true });
}

function showGame() {
  if (bookScreen.hidden) return;
  reader.close();
  bookScreen.hidden = true;
  gameScreen.hidden = false;
  byId('game-tools').inert = false;
  byId('game-tools').classList.remove('inactive');
  gameTab.setAttribute('aria-pressed', 'true');
  bookTab.setAttribute('aria-pressed', 'false');
  byId('game-name').focus({ preventScroll: true });
}

byId('open-book').addEventListener('click', showBook);
bookTab.addEventListener('click', showBook);
gameTab.addEventListener('click', showGame);
window.addEventListener('pagehide', () => clearTimeout(bookTimer));

byId('restart').addEventListener('click', () => {
  clearTimeout(bookTimer);
  audio.pause();
  solved.clear();
  tried.forEach(options => options.clear());
  selected = -1;
  tokens.forEach(token => token.classList.remove('pop'));
  schoolForm.reset();
  ruleRows.forEach(row => row.classList.remove('needs-answer'));
  schoolFeedback.textContent = '';
  completion.hidden = true;
  reflection.hidden = true;
  game.hidden = false;
  updateScore();
  renderCase();
  title.focus({ preventScroll: true });
});

updateSoundButton();
renderCase();
