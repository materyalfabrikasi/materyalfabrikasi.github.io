'use strict';

const select = (id) => document.getElementById(id);
const stage = select('stage');
const set = select('set');
const title = select('title');
const step = select('step');
const question = select('question');
const controls = select('controls');
const feedback = select('feedback');
const stars = select('stars');
const sound = select('sound');
const listen = select('listen');

const bookUrl = 'kitap/index.html#kultur-parkuru';
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
const voice = new Audio();
const effect = new Audio();
effect.volume = .65;
const tasks = [
  { title: 'Ders zili çaldı.', question: 'Şimdi ne yapmalısın?', scene: 'school', success: 'Çocuklar sınıfa girdi.' },
  { title: 'Sınıf başkanı sensin.', question: 'Öğrenciler sınıfta geziyor. Ne söylersin?', scene: 'settle', success: 'Arkadaşların yerlerine oturdu. Sınıf sessizleşti.' },
  { title: 'Öğretmen geldi.', question: 'Emre sandalyesinde oturuyor. “Ayağa kalk” düğmesine dokun.', scene: 'greeting', success: 'Günaydın öğretmenim.' },
  { title: 'Bugün sen nöbetçisin.', question: 'Silgiyi yazıların üzerinde gezdirerek tahtayı temizle.', scene: 'board', success: 'Tahtayı temizledin.' }
];

let taskIndex = -1;
let earned = 0;
let complete = false;
let muted = false;
let timers = [];
let boardState;

function later(action, delay) {
  const timer = window.setTimeout(() => {
    timers = timers.filter((pending) => pending !== timer);
    action();
  }, delay);
  timers.push(timer);
}

function clearTimers() {
  timers.forEach(window.clearTimeout);
  timers = [];
}

function playRecording(path) {
  if (muted) return;
  if (voice.getAttribute('src') !== path) {
    voice.pause();
    voice.src = path;
  }
  voice.currentTime = 0;
  voice.play().catch(() => {});
}

function playQuestion() {
  if (!listen.hidden) playRecording('s' + (taskIndex + 1) + '.mp3');
}

function playEffect(file) {
  if (muted) return;
  const path = 'kahraman/ses/' + file + '.wav';
  if (effect.getAttribute('src') !== path) effect.src = path;
  effect.currentTime = 0;
  effect.play().catch(() => {});
}

function setSound(enabled) {
  muted = !enabled;
  sound.setAttribute('aria-pressed', String(enabled));
  sound.textContent = enabled ? 'Ses açık' : 'Ses kapalı';
  if (muted) {
    voice.pause();
    effect.pause();
  }
}

sound.addEventListener('click', () => {
  setSound(muted);
  if (!muted) {
    playEffect('tik');
    playQuestion();
  }
});

listen.addEventListener('click', () => {
  if (muted) setSound(true);
  playEffect('tik');
  playQuestion();
});

function sayFeedback(message, retry = false) {
  feedback.classList.toggle('retry', retry);
  feedback.textContent = message;
}

function updateStars() {
  stars.setAttribute('aria-label', earned + ' / ' + tasks.length + ' yıldız kazanıldı');
  stars.replaceChildren(...Array.from({ length: tasks.length }, (_, index) => {
    const star = document.createElement('li');
    star.className = index < earned ? 'earned' : '';
    star.setAttribute('aria-hidden', 'true');
    star.textContent = index < earned ? '★' : '☆';
    return star;
  }));
}

function actors(pupils) {
  return pupils.map(([name, x, extra = ''], index) =>
    '<img class="actor ' + extra + '" src="kahraman/gorsel/' + name + '.webp" alt="" draggable="false" style="--x:' + x + '%;--delay:' + (index * .12) + 's">'
  ).join('');
}

const schoolPupils = actors([['emre', 20], ['elif', 34], ['arkadas', 48]]);

function action(name, label, style = '') {
  return '<button type="button" class="' + style + '" data-action="' + name + '">' + label + '</button>';
}

function choice(name, label, recording) {
  return '<div class="choice">' + action(name, label, 'choice-answer') +
    '<button type="button" class="choice-listen" data-action="listen-option" data-recording="' + recording +
    '" aria-label="Dinle. ' + label + '">Dinle</button></div>';
}

function showTask(index) {
  clearTimers();
  voice.pause();
  listen.hidden = false;
  taskIndex = index;
  complete = false;
  const task = tasks[index];
  stage.dataset.scene = task.scene;
  set.className = 'set';
  step.textContent = 'Görev ' + (index + 1) + ' / ' + tasks.length;
  title.textContent = task.title;
  question.textContent = task.question;
  sayFeedback('');

  switch (index) {
    case 0:
      set.classList.add('school');
      set.innerHTML = schoolPupils;
      controls.innerHTML = choice('correct', 'Sınıfa gitmeliyim.', 'a.mp3') + choice('wrong', 'Bahçede oynamalıyım.', 'b.mp3');
      break;
    case 1:
      set.classList.add('settle');
      set.innerHTML = '<img class="pose chatting" src="kahraman/gorsel/sinif-konusuyor.webp" alt="İki öğrenci sandalyelerinin önünde ayakta konuşuyor.">' +
        '<img class="pose lowering" src="kahraman/gorsel/sinif-oturuyor.webp" alt="">' +
        '<img class="pose seated" src="kahraman/gorsel/sinif-sessiz.webp" alt="İki öğrenci sandalyelerine oturmuş, sessizce bekliyor.">' +
        '<span aria-hidden="true" class="bubble chat" style="--x:30%">● ● ●</span>' +
        '<span aria-hidden="true" class="bubble chat" style="--x:68%">● ● ●</span>' +
        '<span class="bubble speaker">Lütfen yerimize oturalım.</span>';
      controls.innerHTML = choice('wrong', 'Hadi daha yüksek sesle konuşalım.', 'c.mp3') + choice('correct', 'Lütfen yerimize oturalım.', 'd.mp3');
      break;
    case 2:
      set.classList.add('greeting');
      set.innerHTML = '<img class="pose seated" src="kahraman/gorsel/oturuyor.webp" alt="Emre sınıfta sandalyesinde oturuyor.">' +
        '<img class="pose upright" src="kahraman/gorsel/ayakta.webp" alt="Emre sandalyesinin yanında ayakta, öğretmenine dönük.">' +
        '<span class="pose-label seated" aria-hidden="true">Emre oturuyor</span>' +
        '<span class="pose-label upright" aria-hidden="true">Emre ayakta</span>' +
        '<span class="bubble" aria-hidden="true">Günaydın öğretmenim.</span>';
      controls.innerHTML = action('correct', '<span aria-hidden="true">↑</span> Ayağa kalk', 'primary');
      break;
    case 3:
      showBoard();
      break;
  }
  title.focus({ preventScroll: true });
  playEffect(index === 0 ? 'okul-zili' : 'tik');
  playQuestion();
}

function award(animation, delay) {
  if (complete) return;
  complete = true;
  earned += 1;
  if (animation) set.classList.add(animation);
  const task = tasks[taskIndex];
  controls.querySelectorAll('button').forEach((button) => { button.disabled = true; });
  updateStars();
  sayFeedback(task.success + ' Bir yıldız kazandın.');
  playEffect('dogru');
  later(() => {
    if (taskIndex === 0) {
      showTask(1);
      return;
    }
    if (taskIndex === tasks.length - 1) {
      showBadge();
      return;
    }
    controls.innerHTML = action('next', 'Sıradaki görev <span aria-hidden="true">→</span>', 'primary');
    controls.firstElementChild.focus({ preventScroll: true });
  }, motion.matches && taskIndex !== tasks.length - 1 ? 250 : delay);
}

function showBoard() {
  const marks = ['A', 'B', 'C', '★', '1', '2', '3', '☀'];
  set.innerHTML = '<div class="board" tabindex="0" role="img" aria-label="Üzerinde sekiz tebeşir izi bulunan tahta">' +
    marks.map((mark, index) => '<span class="chalk" aria-hidden="true" style="--col:' + index % 4 + ';--row:' + Math.floor(index / 4) + ';--rotate:' + ((index % 3 - 1) * 8) + 'deg">' + mark + '</span>').join('') +
    '</div><button class="eraser" type="button" aria-label="Silgiyi tut ve tahtanın üzerinde sürükle"></button>';
  controls.innerHTML = action('erase', 'Bir izi sil');
  const board = set.querySelector('.board');
  const eraser = set.querySelector('.eraser');
  const chalk = [...board.querySelectorAll('.chalk')];
  boardState = { board, eraser, chalk, left: chalk.length };
  sayFeedback('Tahtada 8 iz var.');

  function move(event) {
    if (complete || boardState.left === 0) return;
    const bounds = set.getBoundingClientRect();
    eraser.style.left = (event.clientX - bounds.left) + 'px';
    eraser.style.bottom = (bounds.bottom - event.clientY) + 'px';
    chalk.forEach((mark) => {
      const rect = mark.getBoundingClientRect();
      if (!mark.hidden && event.clientX >= rect.left + 7 && event.clientX <= rect.right - 7 &&
          event.clientY >= rect.top + 5 && event.clientY <= rect.bottom - 5) {
        erase(mark);
      }
    });
  }

  for (const handle of [board, eraser]) {
    handle.addEventListener('pointerdown', (event) => {
      if (event.button !== 0 || boardState.left === 0) return;
      event.preventDefault();
      handle.setPointerCapture(event.pointerId);
      board.classList.add('erasing');
      move(event);
    });
    handle.addEventListener('pointermove', (event) => {
      if (handle.hasPointerCapture(event.pointerId)) move(event);
    });
    handle.addEventListener('lostpointercapture', () => board.classList.remove('erasing'));
  }
  eraser.addEventListener('click', (event) => {
    if (event.detail === 0) erase();
  });
  board.addEventListener('keydown', (event) => {
    if (event.code === 'Space' || event.key === 'Enter') {
      event.preventDefault();
      erase();
    }
  });
}

function erase(mark = boardState.chalk.find((item) => !item.hidden)) {
  if (!mark || mark.hidden || boardState.left === 0) return;
  mark.hidden = true;
  boardState.left -= 1;
  if (boardState.left) {
    boardState.board.setAttribute('aria-label', 'Tahta. Kalan iz: ' + boardState.left);
    sayFeedback('Tahtada ' + boardState.left + ' iz kaldı.');
    playEffect('silgi');
    return;
  }
  boardState.board.setAttribute('aria-label', 'Temiz tahta');
  boardState.board.classList.remove('erasing');
  boardState.eraser.hidden = true;
  award(null, 1150);
}

function showBadge() {
  voice.pause();
  listen.hidden = true;
  step.textContent = earned + ' / ' + tasks.length + ' görev tamamlandı.';
  title.textContent = 'Tebrikler.';
  question.textContent = 'Dört yıldız kazandın. Şimdi “Emre Türkiye’de Okulda” kitabı açılıyor.';
  set.insertAdjacentHTML('beforeend', '<div class="badge"><span aria-hidden="true">★</span><strong>Okul Kültürü Dedektifi</strong></div>');
  controls.innerHTML = '<a class="primary" href="' + bookUrl + '">Kitabı aç <span aria-hidden="true">→</span></a>';
  sayFeedback('Okul Kültürü Dedektifi rozetini kazandın.');
  title.focus({ preventScroll: true });
  playEffect('rozet-efekti');
  later(() => window.location.assign(bookUrl), 6500);
}

controls.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button || button.disabled) return;
  switch (button.dataset.action) {
    case 'start':
      showTask(0);
      break;
    case 'next':
      showTask(taskIndex + 1);
      break;
    case 'listen-option':
      if (muted) setSound(true);
      playEffect('tik');
      playRecording(button.dataset.recording);
      break;
    case 'correct':
      if (taskIndex === 0) award('in-line', 2000);
      if (taskIndex === 1) award('quiet', 1150);
      if (taskIndex === 2) {
        question.textContent = 'Emre ayağa kalktı ve öğretmenini selamladı.';
        award('standing', 1550);
      }
      break;
    case 'wrong':
      if (taskIndex === 0) {
        sayFeedback('Ders zili çalınca sınıfa gideriz. Bir daha dene.', true);
      } else {
        sayFeedback('Sınıfı sakinleştirmek için nazik bir cümle seç.', true);
      }
      playEffect('tekrar');
      break;
    case 'erase':
      erase();
      break;
  }
});

set.className = 'set home';
set.innerHTML = schoolPupils;
updateStars();
