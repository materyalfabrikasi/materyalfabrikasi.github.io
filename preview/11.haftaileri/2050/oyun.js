'use strict';

const get = id => document.getElementById(id);
const letters = ['A', 'B', 'C'];
const sounds = Object.fromEntries(['secim', 'olumlu', 'uyari', 'bitis'].map(name => [
  name, new Audio('2050/ses/' + name + '.wav')
]));
const form = get('decision-form');
const scene = get('scene-image');
const narration = new Audio();
const audioStatus = get('audio-status');
const validation = get('validation');
let answers = [];
let index = 0;
let soundOn = true;
let playingSound;
let activePlayback;
let bookTimer;

function playSound(name) {
  if (!soundOn || activePlayback) return;
  playingSound?.pause();
  playingSound = sounds[name];
  playingSound.currentTime = 0;
  playingSound.volume = 0.65;
  playingSound.play().catch(() => {});
}

get('sound').addEventListener('click', () => {
  soundOn = !soundOn;
  get('sound').setAttribute('aria-pressed', String(soundOn));
  get('sound-label').textContent = soundOn ? 'Ses açık' : 'Ses kapalı';
  if (soundOn) playSound('secim');
  else {
    playingSound?.pause();
    stopNarration();
  }
});

function stopNarration() {
  if (!activePlayback) return;
  const {button, label} = activePlayback;
  activePlayback = undefined;
  narration.pause();
  button.textContent = 'Dinle';
  button.setAttribute('aria-label', label + ' dinle');
  button.removeAttribute('data-playing');
}

narration.addEventListener('ended', stopNarration);

function listenButton(file, label) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'listen';
  button.textContent = 'Dinle';
  button.setAttribute('aria-label', label + ' dinle');
  button.addEventListener('click', () => {
    const wasPlaying = activePlayback?.button === button;
    stopNarration();
    audioStatus.hidden = true;
    if (wasPlaying) return;

    playingSound?.pause();
    const playback = {button, label};
    activePlayback = playback;
    narration.src = '2050/ses/' + file;
    button.textContent = 'Durdur';
    button.setAttribute('aria-label', label + ' durdur');
    button.setAttribute('data-playing', '');
    narration.play().catch(() => {
      if (activePlayback !== playback) return;
      stopNarration();
      audioStatus.textContent = 'Ses kaydı oynatılamadı. Tekrar Dinle’ye basabilirsin.';
      audioStatus.hidden = false;
    });
  });
  return button;
}

function showQuestion() {
  const question = okulKararlari[index];
  get('question-title').textContent = question.title;
  get('prompt').textContent = question.prompt;
  get('progress-copy').textContent = 'KARAR ' + (index + 1) + ' / ' + okulKararlari.length;
  get('progress').value = index;
  scene.src = '2050/gorseller/' + question.image + '.jpg';
  scene.alt = question.alt;
  audioStatus.hidden = true;
  const promptAudio = get('prompt-audio');
  promptAudio.replaceChildren();
  if (question.audio) {
    promptAudio.append(listenButton(question.audio.prompt, 'Soru kaydını'));
  }

  get('options').replaceChildren(...question.options.map((text, i) => {
    const option = document.createElement('label');
    option.className = 'option';
    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = 'decision';
    radio.value = i;
    const letter = document.createElement('span');
    letter.className = 'letter';
    letter.textContent = letters[i];
    const copy = document.createElement('span');
    copy.textContent = text;
    option.append(radio, letter, copy);
    if (!question.audio) return option;
    const row = document.createElement('div');
    row.className = 'option-row';
    row.append(option, listenButton(question.audio.options[i], letters[i] + ' şıkkını'));
    return row;
  }));

  validation.hidden = true;
  get('question-title').focus();
}

function startGame() {
  clearTimeout(bookTimer);
  answers = [];
  index = 0;
  get('intro').hidden = true;
  get('results').hidden = true;
  get('play').hidden = false;
  showQuestion();
  playSound('secim');
}

get('start').addEventListener('click', startGame);
get('restart').addEventListener('click', startGame);
get('options').addEventListener('change', () => {
  validation.hidden = true;
  playSound('secim');
});

function showResults() {
  get('play').hidden = true;
  get('results').hidden = false;
  get('book-notice').hidden = false;
  get('history').parentElement.open = false;
  get('history').replaceChildren(...answers.map((choice, i) => {
    const question = okulKararlari[i];
    const item = document.createElement('li');
    const title = document.createElement('strong');
    const selection = document.createElement('p');
    title.textContent = question.title;
    selection.textContent = question.options[choice];
    item.append(title, selection);
    return item;
  }));
  get('results-title').focus();
  playSound('bitis');
  bookTimer = setTimeout(() => location.assign(get('open-book').href), 15000);
}

form.addEventListener('submit', event => {
  event.preventDefault();
  if (get('play').hidden) return;
  const chosen = form.querySelector('input:checked');
  if (!chosen) {
    validation.hidden = false;
    form.querySelector('input').focus();
    playSound('uyari');
    return;
  }

  stopNarration();
  answers.push(Number(chosen.value));
  index += 1;
  if (index === okulKararlari.length) {
    showResults();
    return;
  }
  showQuestion();
  playSound('olumlu');
});

get('stay').addEventListener('click', () => {
  clearTimeout(bookTimer);
  get('book-notice').hidden = true;
  get('open-book').focus();
});
