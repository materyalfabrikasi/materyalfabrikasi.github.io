'use strict';

const words = [
  { image: 'zil', text: 'zil', description: 'Duvardaki yuvarlak kırmızı ses aygıtı', extras: 'estü' },
  { image: 'kitap', text: 'kitap', description: 'Kapaklı, sayfaları olan bir okuma nesnesi', extras: 'ıebs' },
  { image: 'kalem', text: 'kalem', description: 'Sivri uçlu, sarı bir yazı aracı', extras: 'inrt' },
  { image: 'tahta', text: 'tahta', description: 'Tebeşirle yazılan büyük yeşil pano', extras: 'kdeş' },
  { image: 'sinif-baskani', text: 'sınıf başkanı', description: 'Omzunda kuşak ve elinde liste olan öğrenci', extras: 'imet' },
  { image: 'ogretmen-masasi', text: 'öğretmen masası', description: 'Üstünde kitap ve saksı olan büyük ahşap masa', extras: 'ougş' }
];
const get = id => document.getElementById(id);
const buttons = {
  check: get('check'),
  undo: get('undo'),
  clear: get('clear'),
  next: get('next'),
  motion: get('motion'),
  sound: get('sound')
};
const pool = get('pool');
const slots = get('slots');
const feedback = get('feedback');
const openBook = get('open-book');
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const sounds = {
  take: [[660, 0, .075]],
  erase: [[360, 0, .07]],
  retry: [[330, 0, .12], [260, .105, .12]],
  success: [[523, 0, .12], [659, .09, .12], [784, .18, .18]],
  finish: [[523, 0, .15], [659, .12, .15], [784, .24, .15], [1047, .36, .26]]
};

let round, target, firstTry, solved, selected, tiles, slotCells, correctFirstTry, skipped, bookTimer;
let motion = !motionPreference.matches;
let sound = true;
let audio, volume;

function shuffle(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function toggleLabel(button, on) {
  button.setAttribute('aria-pressed', String(on));
  button.querySelector('span').textContent = on ? 'açık' : 'kapalı';
}

function showMotion() {
  document.body.classList.toggle('motion-paused', !motion);
  toggleLabel(buttons.motion, motion);
}

function playSound(effect) {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!sound || !Audio) return;
  try {
    if (!audio) {
      audio = new Audio();
      volume = audio.createGain();
      volume.connect(audio.destination);
    }
    if (audio.state === 'suspended') audio.resume().catch(() => {});
    for (const [frequency, delay, length] of sounds[effect]) {
      const start = audio.currentTime + delay + .008;
      const tone = audio.createOscillator();
      const envelope = audio.createGain();
      tone.type = 'sine';
      tone.frequency.value = frequency;
      envelope.gain.setValueAtTime(.001, start);
      envelope.gain.exponentialRampToValueAtTime(.11, start + .012);
      envelope.gain.exponentialRampToValueAtTime(.001, start + length);
      tone.connect(envelope).connect(volume);
      tone.start(start);
      tone.stop(start + length);
    }
  } catch {
    // The game stays playable when the browser cannot play effects.
  }
}

function message(text, tone = '') {
  feedback.textContent = text;
  feedback.dataset.tone = tone;
}

function progress() {
  get('progress-count').textContent = (round + 1) + ' / ' + words.length;
  const segments = words.map((_, index) => {
    const segment = document.createElement('i');
    if (index < round || (index === round && solved)) segment.className = 'finished';
    if (index === round && !solved) segment.className = 'current';
    return segment;
  });
  get('segments').replaceChildren(...segments);
}

function updateWriting() {
  slotCells.forEach((cell, index) => {
    const tile = selected[index];
    cell.textContent = tile?.letter ?? '';
    cell.setAttribute('aria-label', tile ? 'Harf ' + (index + 1) + ', ' + tile.letter : 'Boş harf kutusu ' + (index + 1));
    cell.classList.toggle('filled', Boolean(tile));
    cell.classList.toggle('current', !solved && index === selected.length);
  });
  const full = selected.length === target.length;
  for (const tile of tiles) {
    const used = selected.includes(tile);
    tile.button.classList.toggle('used', used);
    tile.button.disabled = used || full || solved;
  }
  buttons.undo.disabled = solved || !selected.length;
  buttons.clear.disabled = solved || !selected.length;
  buttons.check.disabled = solved || !full;
}

function createWriting(word) {
  selected = [];
  target = word.text.replaceAll(' ', '');
  slotCells = [];
  slots.classList.remove('correct', 'retry');
  slots.replaceChildren(...word.text.split(' ').map(part => {
    const group = document.createElement('div');
    group.className = 'slot-group';
    for (let index = 0; index < part.length; index++) {
      const cell = document.createElement('span');
      cell.className = 'slot';
      cell.setAttribute('role', 'img');
      slotCells.push(cell);
      group.append(cell);
    }
    return group;
  }));

  tiles = shuffle([...(target + word.extras)]).map((letter, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tile';
    button.style.setProperty('--speed', (1.65 + (index % 4) * .27) + 's');
    button.style.setProperty('--delay', (-index * .41) + 's');
    button.append(document.createElement('span'));
    button.firstElementChild.textContent = letter;
    const tile = { button, letter };
    button.addEventListener('click', event => take(tile, event.detail === 0));
    return tile;
  });
  pool.replaceChildren(...tiles.map(tile => tile.button));
  updateWriting();
}

function showRound(focus = false) {
  solved = false;
  firstTry = true;
  const word = words[round];
  get('clue').src = 'gorseller/' + word.image + '.jpg';
  get('clue').alt = word.description;
  buttons.check.hidden = false;
  buttons.undo.hidden = false;
  buttons.clear.hidden = false;
  buttons.next.className = 'secondary';
  message('');
  createWriting(word);
  progress();
  if (focus) get('activity').focus();
}

function take(tile, moveFocus = false) {
  if (solved || selected.includes(tile) || selected.length >= target.length) return;
  selected.push(tile);
  slots.classList.remove('retry');
  message('');
  updateWriting();
  playSound('take');
  if (moveFocus) {
    const next = tiles.find(item => !item.button.disabled);
    (next?.button ?? buttons.check).focus();
  }
}

function erase(all = false) {
  if (solved || !selected.length) return;
  if (all) selected = [];
  else selected.pop();
  slots.classList.remove('retry');
  updateWriting();
  message('');
  playSound('erase');
}

function checkWord() {
  if (solved || selected.length !== target.length) return;
  const answer = selected.map(tile => tile.letter).join('');
  if (answer !== target) {
    firstTry = false;
    slots.classList.add('retry');
    message('Bir daha dene. Görsele bak ve seçtiğin harfleri kontrol et.', 'retry');
    playSound('retry');
    return;
  }
  slots.classList.add('correct');
  solved = true;
  if (firstTry) correctFirstTry++;
  updateWriting();
  buttons.next.className = 'primary';
  buttons.check.hidden = true;
  buttons.undo.hidden = true;
  buttons.clear.hidden = true;
  message('Doğru! ' + words[round].text, 'correct');
  progress();
  playSound('success');
  buttons.next.focus();
}

function finish() {
  get('game').hidden = true;
  get('keyboard-hint').hidden = true;
  get('instruction').hidden = true;
  get('progress-card').hidden = true;
  get('results').hidden = false;
  get('writing-score').textContent = correctFirstTry + ' / ' + words.length;
  get('skipped-count').textContent = skipped;
  get('result-title').focus();
  playSound('finish');
  bookTimer = setTimeout(() => location.assign(openBook.href), 8500);
}

function start(focus = false) {
  clearTimeout(bookTimer);
  round = 0;
  correctFirstTry = 0;
  skipped = 0;
  get('game').hidden = false;
  get('instruction').hidden = false;
  get('keyboard-hint').hidden = false;
  get('progress-card').hidden = false;
  get('results').hidden = true;
  showRound(focus);
}

buttons.check.addEventListener('click', checkWord);
buttons.undo.addEventListener('click', () => erase());
buttons.clear.addEventListener('click', () => erase(true));
buttons.next.addEventListener('click', () => {
  if (!solved) skipped++;
  round++;
  if (round === words.length) finish();
  else showRound(true);
});
buttons.motion.addEventListener('click', () => {
  motion = !motion;
  showMotion();
});
motionPreference.addEventListener('change', event => {
  motion = !event.matches;
  showMotion();
});
buttons.sound.addEventListener('click', () => {
  sound = !sound;
  toggleLabel(buttons.sound, sound);
  if (volume) volume.gain.value = sound ? 1 : 0;
  if (sound) playSound('take');
});
get('restart').addEventListener('click', () => start(true));

const fullscreen = get('fullscreen');
if (document.fullscreenEnabled) {
  fullscreen.hidden = false;
  fullscreen.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      fullscreen.hidden = true;
    }
  });
  document.addEventListener('fullscreenchange', () => {
    fullscreen.textContent = document.fullscreenElement ? 'Tam ekrandan çık' : 'Tam ekran';
  });
}
openBook.addEventListener('click', event => {
  if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) clearTimeout(bookTimer);
});

document.addEventListener('keydown', event => {
  if (round >= words.length || solved || event.altKey || event.ctrlKey || event.metaKey || event.repeat || event.isComposing) return;
  if (event.key === 'Backspace') {
    event.preventDefault();
    if (selected.length === 1 && document.activeElement === buttons.undo) get('activity').focus({ preventScroll: true });
    erase();
    return;
  }
  const key = event.key.toLocaleLowerCase('tr');
  const tile = tiles.find(item => item.letter === key && !item.button.disabled);
  if (tile) {
    event.preventDefault();
    take(tile, document.activeElement?.classList.contains('tile'));
  }
});

showMotion();
start();
