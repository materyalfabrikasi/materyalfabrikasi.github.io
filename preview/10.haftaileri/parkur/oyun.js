'use strict';

const stations = [
  [5, 'Okul kulüpleri', 'Türkiye’de bazı okullarda Tiyatro Kulübü, Çevre Koruma Kulübü ve Spor Kulübü gibi öğrenci kulüpleri bulunur.', 'Senin okulunda hangi kulüpler var? Hangisine katılmak isterdin?'],
  [6, 'Okul bahçesi', 'Türkiye’deki okullarda teneffüste nöbetçi öğretmen bulunur.', 'Senin okulunda teneffüste yardıma ihtiyacın olursa kime gidersin?'],
  [9, 'Bayrak direği', 'Türkiye’de normal bir okul haftasında pazartesi derslerden önce ve cuma derslerden sonra bayrak töreni yapılır.', 'Senin okulunda bayrak töreni oluyor mu? Oluyorsa ne zaman?'],
  [12, 'Bayrak töreni', 'Türkiye’de okullardaki bayrak töreninde öğrenciler İstiklâl Marşı’nı birlikte söyler.', 'Senin okulunda öğrenciler hangi durumlarda birlikte marş söyler?'],
  [15, 'Sınıf kapısı', 'Türkiye’de öğrenciler öğretmenlerine “Öğretmenim” veya “Hocam” diye seslenebilir.', 'Senin okulunda öğretmenine nasıl seslenirsin? Bir örnek cümle söyle.'],
  [18, 'Sınıf', 'Türkiye’de iki öğrencinin aynı sırayı paylaştığı sınıflar vardır. Öğrenciler yanlarında oturan arkadaşlarına “sıra arkadaşım” diyebilir.', 'Senin sınıfında öğrenciler nasıl oturur? Yanında oturan kişiye ne dersin?'],
  [21, 'Sınıf panosu', 'Türkiye’de birçok sınıfın panosunda öğrenci çalışmaları ve duyurular sergilenir.', 'Senin sınıfında neler sergileniyor? Bunları nerede görebiliriz?'],
  [24, 'Atatürk Köşesi', 'Türkiye’deki okullarda Atatürk’ü anmak için Atatürk Köşesi hazırlanır.', 'Senin okulunda önemli kişileri veya olayları hatırlatan bir köşe var mı? Bir örnek ver.'],
  [27, 'Kutlama salonu', 'Türkiye’de Öğretmenler Günü 24 Kasım’da kutlanır. Bazı okullarda öğrenciler o gün öğretmenlerine teşekkür etmek için etkinlik düzenler.', 'Senin okulunda öğretmenler için özel bir gün veya etkinlik var mı? Varsa nasıl kutlanıyor?'],
  [30, 'Kültür köprüsü', 'Türkiye’deki okulların törenleri ve sınıf yaşamıyla ilgili örnekler gördün.', 'Şimdi sen, kendi okulunla Türkiye’deki okullar arasında bir benzerlik ve bir farklılık söyle.']
].map(([cell, name, context, question]) => ({ cell, name, context, question }));

const lastCell = stations.at(-1).cell;
const stationNumberByCell = new Map(stations.map(({ cell }, index) => [cell, index + 1]));
const get = id => document.getElementById(id);
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const soundKey = '10-hafta-kultur-yolu-ses';
const emptySquareMessage = 'Bu karede görev yok. Zarı tekrar at!';
const pips = [[4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
const colors = [
  ['#ffcb72', '#543518'], ['#4aa8dd', '#102f48'], ['#bca5eb', '#33234e'],
  ['#f08067', '#441f19'], ['#ffdf73', '#52370a'], ['#6ec8ad', '#133c32'],
  ['#ed91b8', '#48223b'], ['#8ebc62', '#283c12']
];

function read(key) {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
}

function write(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

let state;
let muted = read(soundKey) === true;
let audio;
let phaseTimer;
let bookTimer;
let rollingAnimation;
let moving = false;
let rolling = false;

const sounds = {
  start: [[205, 0, .075], [255, .09, .075], [210, .18, .07], [285, .27, .08]],
  roll: [[370, 0, .085], [494, .08, .10]],
  step: [[340, 0, .046]],
  station: [[523.25, 0, .14], [659.25, .09, .16], [783.99, .18, .22]],
  answer: [[440, 0, .11], [587, .07, .16]],
  finish: [[523, 0, .18], [659, .12, .18], [784, .24, .18], [1047, .36, .30]]
};

function prepareAudio() {
  if (muted) return;
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  if (!AudioEngine) return;
  try {
    audio ??= new AudioEngine();
    if (audio.state === 'suspended') audio.resume().catch(() => {});
  } catch {}
}

function playSound(name) {
  if (muted || !audio || audio.state === 'closed') return;
  for (const [frequency, offset, duration] of sounds[name]) {
    const time = audio.currentTime + offset + .01;
    const tone = audio.createOscillator();
    const envelope = audio.createGain();
    tone.type = name === 'start' || name === 'step' ? 'triangle' : 'sine';
    tone.frequency.setValueAtTime(frequency, time);
    envelope.gain.setValueAtTime(.0001, time);
    envelope.gain.exponentialRampToValueAtTime(name === 'step' ? .042 : .088, time + .012);
    envelope.gain.exponentialRampToValueAtTime(.0001, time + duration);
    tone.connect(envelope).connect(audio.destination);
    tone.start(time);
    tone.stop(time + duration + .01);
  }
}

function updateSound() {
  get('sound').setAttribute('aria-pressed', String(!muted));
  get('sound-label').textContent = muted ? 'Ses kapalı' : 'Ses açık';
}

get('sound').onclick = () => {
  muted = !muted;
  write(soundKey, muted);
  updateSound();
  if (!muted) {
    prepareAudio();
    playSound('step');
  } else if (audio) {
    const previous = audio;
    audio = null;
    previous.close().catch(() => {});
  }
};

function buildRoute() {
  const curves = [
    [[94, 542], [316, 515], [560, 568], [776, 536]],
    [[776, 536], [954, 514], [961, 321], [785, 320]],
    [[785, 320], [609, 316], [384, 369], [212, 322]],
    [[212, 322], [42, 278], [50, 117], [202, 105]],
    [[202, 105], [386, 89], [634, 146], [867, 100]]
  ];
  const points = [];
  let travelled = 0;
  for (const [start, controlA, controlB, end] of curves) {
    for (let index = points.length ? 1 : 0; index <= 100; index++) {
      const t = index / 100;
      const rest = 1 - t;
      const [x, y] = start.map((value, axis) => rest ** 3 * value + 3 * rest ** 2 * t * controlA[axis] +
        3 * rest * t ** 2 * controlB[axis] + t ** 3 * end[axis]);
      const previous = points.at(-1);
      if (previous) travelled += Math.hypot(x - previous.x, y - previous.y);
      points.push({ x, y, distance: travelled });
    }
  }
  const cellLength = travelled / (lastCell + 1);
  function pointAt(distance) {
    const upper = points.findIndex(point => point.distance >= distance - 1e-7);
    const before = points[Math.max(0, upper - 1)];
    const after = points[Math.max(1, upper)];
    const span = after.distance - before.distance;
    const ratio = (distance - before.distance) / span;
    const dx = after.x - before.x;
    const dy = after.y - before.y;
    const length = Math.hypot(dx, dy);
    return { x: before.x + dx * ratio, y: before.y + dy * ratio, nx: -dy / length, ny: dx / length };
  }
  return {
    points, cellLength, pointAt,
    centers: Array.from({ length: lastCell + 1 }, (_, cell) => pointAt((cell + .5) * cellLength))
  };
}

const route = buildRoute();
const track = get('track').getContext('2d');

function routeLine() {
  track.beginPath();
  route.points.forEach(({ x, y }, index) => {
    if (index === 0) track.moveTo(x, y);
    else track.lineTo(x, y);
  });
}

function tile(cell) {
  const sections = Array.from({ length: 11 }, (_, index) => route.pointAt((cell + index / 10) * route.cellLength));
  track.beginPath();
  for (const { x, y, nx, ny } of sections) track.lineTo(x + nx * 29, y + ny * 29);
  for (const { x, y, nx, ny } of sections.reverse()) track.lineTo(x - nx * 29, y - ny * 29);
  track.closePath();
}

function drawBoard() {
  if (!track) return;
  track.setTransform(2, 0, 0, 2, 0, 0);
  track.clearRect(0, 0, 1000, 630);
  track.lineCap = 'round';
  track.lineJoin = 'round';
  routeLine();
  track.lineWidth = 80;
  track.strokeStyle = '#1f4d3459';
  track.stroke();
  track.lineWidth = 72;
  track.strokeStyle = '#214e3a';
  track.stroke();
  for (let cell = 0; cell <= lastCell; cell++) {
    const stationNumber = stationNumberByCell.get(cell);
    const [fill, ink] = cell === 0 || cell === lastCell ? ['#fff0b4', '#443a15'] : colors[(cell - 1) % colors.length];
    const { x, y } = route.centers[cell];
    tile(cell);
    track.fillStyle = fill;
    track.fill();
    track.lineWidth = cell === state.cell ? 5 : 1.7;
    track.strokeStyle = cell === state.cell ? '#fffdf2' : '#305440';
    track.stroke();
    track.textAlign = 'center';
    track.textBaseline = 'middle';
    track.font = '900 28px system-ui, sans-serif';
    track.fillStyle = ink;
    track.fillText(cell === 0 ? '⚑' : String(cell), x, y + (stationNumber ? 5 : 2));
    if (stationNumber) {
      const answered = stationNumber <= state.stars;
      track.beginPath();
      track.arc(x + 23, y - 14, 11.5, 0, Math.PI * 2);
      track.fillStyle = answered ? '#285d44' : '#203e35';
      track.fill();
      track.font = '900 15px system-ui, sans-serif';
      track.fillStyle = '#ffdd77';
      track.fillText(answered ? '✓' : '★', x + 23, y - 13);
    }
  }
}

function drawDice(value) {
  const current = pips[value - 1] || [];
  get('dice').innerHTML = Array.from({ length: 9 }, (_, position) =>
    `<span class="pip${current.includes(position) ? ' on' : ''}"></span>`).join('');
}

function updateBoard() {
  const { x, y } = route.centers[state.cell];
  get('pawn').style.left = `${x / 10}%`;
  get('pawn').style.top = `${y / 6.3}%`;
  get('stars').textContent = state.stars;
  get('position').textContent = state.cell === 0 ? 'Piyon başlangıçta' : `Piyon ${state.cell}. karede`;
  get('board-progress').textContent = `${state.cell} / ${lastCell} kare`;
  drawBoard();
}

function pendingStation() {
  const station = stations[state.stars];
  return station?.cell === state.cell ? station : null;
}

function say(message) {
  get('live').textContent = message;
}

function showPanel(focus) {
  const station = pendingStation();
  const finish = state.stars === stations.length;
  get('station').hidden = !station;
  get('finish').hidden = !finish;
  get('turn').hidden = Boolean(station || finish);
  if (station) {
    get('station-id').textContent = `KÜLTÜR DURAĞI ${state.stars + 1} / ${stations.length}`;
    get('station-title').textContent = station.name;
    get('station-context').textContent = station.context;
    get('station-question').textContent = station.question;
  } else if (!finish) {
    get('turn-title').textContent = moving ? 'Piyon ilerliyor' : 'Sıra sende';
    const atEmptySquare = !moving && !rolling && state.cell > 0 && !stationNumberByCell.has(state.cell);
    let turnCopy = 'Piyon, zar kadar ilerler. Yıldızlı karelerde durup cevabını sesli söyle.';
    if (moving) turnCopy = 'Piyon sıradaki karelere ilerliyor.';
    else if (atEmptySquare) turnCopy = emptySquareMessage;
    get('turn-copy').textContent = turnCopy;
    get('roll').disabled = rolling || moving;
    get('roll').textContent = rolling ? 'Zar atılıyor…' : moving ? 'Piyon ilerliyor…' : 'Zar at';
  }
  if (focus && !get('reset-dialog').open) {
    get(station ? 'station-title' : finish ? 'finish-title' : 'turn-title').focus({ preventScroll: true });
  }
}

function moveNext() {
  if (pendingStation() || state.stars === stations.length || moving || state.left <= 0) return;
  moving = true;
  showPanel(false);
  function step() {
    state.cell += 1;
    state.left -= 1;
    updateBoard();
    playSound('step');
    const station = pendingStation();
    if (station || state.left === 0) {
      phaseTimer = setTimeout(() => {
        moving = false;
        showPanel(true);
        if (station) {
          playSound('station');
          say(`${station.name}. Kültür durağı ${state.stars + 1}.`);
        } else {
          say(`Piyon ${state.cell}. kareye geldi. ${emptySquareMessage}`);
        }
      }, reducedMotion.matches ? 0 : 205);
    } else {
      phaseTimer = setTimeout(step, reducedMotion.matches ? 65 : 225);
    }
  }
  phaseTimer = setTimeout(step, reducedMotion.matches ? 45 : 180);
}

get('roll').onclick = () => {
  if (rolling || moving || state.left || pendingStation() || state.cell >= lastCell) return;
  prepareAudio();
  playSound('start');
  rolling = true;
  showPanel(false);
  get('dice').classList.add('rolling');
  get('result').textContent = '…';
  const diceValue = () => 1 + Math.floor(Math.random() * 6);
  const value = diceValue();
  if (!reducedMotion.matches) rollingAnimation = setInterval(() => drawDice(diceValue()), 85);
  phaseTimer = setTimeout(() => {
    clearInterval(rollingAnimation);
    get('dice').classList.remove('rolling');
    rolling = false;
    state.left = Math.min(value, lastCell - state.cell);
    drawDice(value);
    get('result').textContent = value;
    playSound('roll');
    say(`Zar ${value} geldi.`);
    moveNext();
  }, reducedMotion.matches ? 160 : 460);
};

get('answer').onclick = () => {
  if (moving || !pendingStation()) return;
  prepareAudio();
  state.stars += 1;
  updateBoard();
  if (state.stars === stations.length) {
    playSound('finish');
    showPanel(true);
    say(`${stations.length} yıldız topladın. Kültür Yolcusu Rozeti senin.`);
    get('book-status').hidden = false;
    bookTimer = setTimeout(() => { location.href = get('book').href; }, 3600);
  } else {
    playSound('answer');
    say(`${state.stars} kültür yıldızı. ${state.left ? 'Piyon kalan adımlarını tamamlıyor.' : 'Yeniden zar atabilirsin.'}`);
    if (state.left) {
      moveNext();
      if (!get('reset-dialog').open) get('turn-title').focus({ preventScroll: true });
    } else showPanel(true);
  }
};

get('book').onclick = () => clearTimeout(bookTimer);
get('reset').onclick = () => {
  get('reset-dialog').returnValue = '';
  get('reset-dialog').showModal();
};
function restartGame(focus = false) {
  clearTimeout(phaseTimer);
  clearTimeout(bookTimer);
  clearInterval(rollingAnimation);
  get('dice').classList.remove('rolling');
  get('book-status').hidden = true;
  rolling = moving = false;
  state = { cell: 0, left: 0, stars: 0 };
  drawDice(0);
  get('result').textContent = '—';
  updateBoard();
  showPanel(focus);
  say(focus ? 'Yeni oyun başladı.' : '');
}

get('reset-dialog').onclose = () => {
  if (get('reset-dialog').returnValue === 'reset') restartGame(true);
};

window.addEventListener('pageshow', event => {
  if (event.persisted) restartGame();
});

updateSound();
restartGame();
