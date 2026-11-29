'use strict';

const scenes = [
  {
    title: 'Okul bahçesindesin.',
    dialogue: 'Öğretmen: “Günaydın çocuklar!”',
    question: 'Sen ne söylersin?',
    alt: 'Öğretmen okul bahçesinde Emre ve arkadaşlarını selamlıyor.',
    answers: ['İyi akşamlar öğretmenim!', 'Günaydın öğretmenim!', 'Hoşça kalın öğretmenim!'],
    correct: 1
  },
  {
    title: 'Öğretmen seni okulda karşılıyor.',
    dialogue: 'Öğretmen: “Okulumuza hoş geldin Emre!”',
    question: 'Sen ne söylersin?',
    alt: 'Öğretmen okulun girişinde Emre’yi karşılıyor.',
    answers: ['Hoş bulduk öğretmenim!', 'Geçmiş olsun öğretmenim!', 'Görüşürüz öğretmenim!'],
    correct: 0
  },
  {
    title: 'Bayrak töreni başlıyor.',
    dialogue: 'Öğretmen: “Çocuklar, hep birlikte İstiklal Marşı’mızı söyleyelim!”',
    question: 'Sen ne yaparsın?',
    alt: 'Öğrencileri arkadan görüyoruz. Okul bahçesinde sıra olmuş, Türk bayrağına bakıyorlar.',
    answers: ['Arkadaşımla konuşurum.', 'Bahçede oyun oynarım.', 'Sıraya girip İstiklal Marşı’nı söylerim.'],
    correct: 2
  },
  {
    title: 'Sınıfa giriyorsun.',
    dialogue: 'Öğretmen: “Emre, bugün Elif’in yanında oturabilirsin.”',
    question: 'Sen ne söylersin?',
    alt: 'Öğretmen Emre’ye sınıfta Elif’in yanındaki boş yeri gösteriyor.',
    answers: ['Geçmiş olsun öğretmenim!', 'Teşekkür ederim öğretmenim!', 'Hoşça kalın öğretmenim!'],
    correct: 1
  },
  {
    title: 'Bugün Öğretmenler Günü.',
    dialogue: 'Öğretmenin sınıfa geliyor.',
    question: 'Öğretmenine ne söylersin?',
    alt: 'Öğretmen sınıfa giriyor. Emre ve Elif ayağa kalkıyor, öğretmenin masasında çiçekler duruyor.',
    answers: ['Mutlu yıllar öğretmenim!', 'İyi tatiller öğretmenim!', 'Öğretmenler Gününüz kutlu olsun!'],
    correct: 2
  }
];

const get = id => document.getElementById(id);
const imagePath = index => 'gorseller/sahne-' + (index + 1) + '.jpg';
const advance = get('next');
const feedback = get('feedback');
const soundButton = get('sound');
const steps = scenes.map(() => document.createElement('span'));
get('steps').append(...steps);
const sceneSound = index => 'sahne-' + (index + 1);
const soundNames = [...scenes.map((_, index) => sceneSound(index)), 'correct', 'retry', 'finish'];
const cues = Object.fromEntries(soundNames.map(name => {
  const media = new Audio('sesler/' + name + '.wav');
  media.preload = 'auto';
  return [name, media];
}));
let activeSound;
let soundEnabled = true;
let current = 0;
let solved = false;
let finishTimer;
let countdownTimer;

function stopSound() {
  if (!activeSound) return;
  activeSound.pause();
  activeSound.currentTime = 0;
  activeSound = null;
}

function playSound(name) {
  stopSound();
  if (!soundEnabled) return;
  activeSound = cues[name];
  activeSound.play().catch(() => {});
}

soundButton.addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  soundButton.setAttribute('aria-pressed', String(soundEnabled));
  soundButton.textContent = soundEnabled ? 'Oyun sesi açık' : 'Oyun sesi kapalı';
  if (soundEnabled) playSound(sceneSound(current));
  else stopSound();
});

function updateProgress() {
  steps.forEach((step, index) => {
    step.classList.toggle('done', index < current || (index === current && solved));
    step.classList.toggle('current', index === current && !solved);
  });
}

function choose(index, button) {
  if (solved || button.getAttribute('aria-disabled') === 'true') return;
  const correct = index === scenes[current].correct;
  button.classList.add(correct ? 'correct' : 'wrong');
  button.setAttribute('aria-disabled', 'true');
  button.querySelector('.choice-mark').textContent = correct ? '✓' : '×';
  feedback.dataset.kind = correct ? 'correct' : 'wrong';
  if (!correct) {
    feedback.textContent = 'ABC'[index] + ' doğru cevap değil. Başka bir seçenek seç.';
    playSound('retry');
    return;
  }

  solved = true;
  for (const choice of get('choices').children) {
    choice.setAttribute('aria-disabled', 'true');
  }
  feedback.textContent = 'Doğru cevap!';
  updateProgress();
  playSound('correct');

  if (current === scenes.length - 1) {
    finishTimer = window.setTimeout(finish, 1200);
  } else {
    advance.hidden = false;
  }
}

function showScene(index) {
  current = index;
  solved = false;
  const scene = scenes[index];
  get('position').textContent = 'Sahne ' + (index + 1) + ' / ' + scenes.length;
  const sceneImage = get('scene-image');
  sceneImage.src = imagePath(index);
  sceneImage.alt = scene.alt;
  get('scene-figure').classList.toggle('ceremony', index === 2);
  get('scene-title').textContent = scene.title;
  get('dialogue').textContent = scene.dialogue;
  get('question').textContent = scene.question;
  advance.hidden = true;
  feedback.textContent = '';
  delete feedback.dataset.kind;

  const choices = scene.answers.map((answer, number) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'choice';
    const letter = document.createElement('span');
    letter.className = 'letter';
    letter.textContent = 'ABC'[number];
    const text = document.createElement('span');
    text.textContent = answer;
    const mark = document.createElement('span');
    mark.className = 'choice-mark';
    mark.setAttribute('aria-hidden', 'true');
    button.append(letter, text, mark);
    button.addEventListener('click', () => choose(number, button));
    return button;
  });
  get('choices').replaceChildren(...choices);
  updateProgress();
  get('scene-title').focus({ preventScroll: true });
  get('game').scrollIntoView({ block: 'start' });
  if (index + 1 < scenes.length) {
    const preload = new Image();
    preload.src = imagePath(index + 1);
  }
  playSound(sceneSound(current));
}

function start() {
  clearTimeout(finishTimer);
  clearInterval(countdownTimer);
  get('intro').hidden = true;
  get('finish').hidden = true;
  get('game').hidden = false;
  showScene(0);
}

function finish() {
  get('game').hidden = true;
  get('finish').hidden = false;
  get('collection').replaceChildren(...scenes.map((_, index) => {
    const image = new Image();
    image.src = imagePath(index);
    image.alt = '';
    return image;
  }));
  get('finish-title').focus();
  playSound('finish');

  let remaining = 5;
  const countdown = get('countdown');
  countdown.textContent = 'Kitap ' + remaining + ' saniye içinde açılacak.';
  countdownTimer = window.setInterval(() => {
    remaining -= 1;
    if (remaining === 0) {
      clearInterval(countdownTimer);
      window.location.assign('kitap/index.html');
      return;
    }
    countdown.textContent = 'Kitap ' + remaining + ' saniye içinde açılacak.';
  }, 1000);
}

get('start').addEventListener('click', start);
get('again').addEventListener('click', start);
advance.addEventListener('click', () => {
  if (solved && current < scenes.length - 1) showScene(current + 1);
});
window.addEventListener('pagehide', () => {
  clearTimeout(finishTimer);
  clearInterval(countdownTimer);
  stopSound();
});
window.addEventListener('pageshow', event => {
  if (event.persisted && solved && current === scenes.length - 1) start();
});
