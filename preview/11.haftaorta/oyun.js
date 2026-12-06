'use strict';

const get = id => document.getElementById(id);
const { scenes } = JSON.parse(get('activity-data').textContent);
const intro = get('intro');
const game = get('game');
const finish = get('finish');
const question = get('question');
const sceneImage = get('scene');
const narration = get('narration');
const audioStatus = get('audio-status');
const countdown = get('countdown');
const book = get('book');

let current = 0;
let soundRequest = 0;
let bookTimer;

function stopSound() {
  soundRequest += 1;
  narration.pause();
  narration.currentTime = 0;
  audioStatus.hidden = true;
}

function playQuestionSound() {
  stopSound();
  const request = soundRequest;
  narration.src = 'sesler/s' + (current + 1) + '.mp3';
  narration.play().catch(() => {
    if (request === soundRequest && !game.hidden) audioStatus.hidden = false;
  });
}

function showScene(index) {
  stopSound();
  current = index;
  const scene = scenes[index];
  get('position').textContent = 'Soru ' + (index + 1) + ' / ' + scenes.length;
  get('steps').value = index + 1;
  question.textContent = scene.question;
  get('example').textContent = scene.example;
  get('support').textContent = scene.support;
  sceneImage.dataset.scene = String(index + 1);
  sceneImage.setAttribute('aria-label', scene.alt);
  get('back').hidden = index === 0;
  question.focus({ preventScroll: true });
}

function startGame() {
  window.clearInterval(bookTimer);
  intro.hidden = true;
  finish.hidden = true;
  game.hidden = false;
  showScene(0);
}

function completeGame() {
  stopSound();
  game.hidden = true;
  finish.hidden = false;
  get('finish-title').focus({ preventScroll: true });

  const bookOpensAt = Date.now() + 5000;
  countdown.hidden = false;
  countdown.textContent = 'Kitap 5 saniye içinde açılacak.';
  bookTimer = window.setInterval(() => {
    const remaining = Math.ceil((bookOpensAt - Date.now()) / 1000);
    if (remaining <= 0) {
      window.clearInterval(bookTimer);
      location.assign(book.href);
      return;
    }
    countdown.textContent = 'Kitap ' + remaining + ' saniye içinde açılacak.';
  }, 200);
}

get('start').addEventListener('click', startGame);
get('again').addEventListener('click', startGame);
get('listen').addEventListener('click', playQuestionSound);
get('back').addEventListener('click', () => showScene(current - 1));
get('advance').addEventListener('click', () => {
  if (current + 1 === scenes.length) completeGame();
  else showScene(current + 1);
});
window.addEventListener('pagehide', () => {
  window.clearInterval(bookTimer);
  stopSound();
  countdown.hidden = true;
});
