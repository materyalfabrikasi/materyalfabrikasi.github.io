'use strict';

const ASSETS = 'kultur-elcisi/';
const SOUND_STORAGE_KEY = 'kultur-elcisi-iki-ulke-v2';
const LEGACY_STORAGE_KEY = 'kultur-elcisi-iki-ulke-v1';
const story = 'Üç görevi sırayla tamamla. Görevler bitince “Kitabı aç” düğmesiyle kitaba geçeceksin.';

const icons = {
  book: '<path d="M12 6a5 5 0 0 0-4-2H3v15h5a5 5 0 0 1 4 2 5 5 0 0 1 4-2h5V4h-5a5 5 0 0 0-4 2v15"/>',
  democracy: '<path d="M3 15h18v6H3zM4 15l3-4h2m6 0h2l3 4M9 4h6v7H9z"/><path d="m10.5 7.5 1 1 2-2"/>',
  respect: '<path d="M20.8 8.8c0 4.6-8.8 9.2-8.8 9.2s-8.8-4.6-8.8-9.2a4.4 4.4 0 0 1 8.8 0 4.4 4.4 0 1 1 8.8 0Z"/>',
  culture: '<path d="M4 4c4-2 6 3 10 1l4-1 2 15-5 1c-4 2-6-3-10-1L4 4Z"/><path d="M7 8c3-.5 5 2 8 1l2-.5M8 13c3-.5 5 2 8 1l2-.5"/>',
  sound: '<path d="M3 9v6h4l5 4V5L7 9H3Zm13-1a6 6 0 0 1 0 8m2-11a10 10 0 0 1 0 14"/>',
  mute: '<path d="M3 9v6h4l5 4V5L7 9H3Zm13 0 5 6m0-6-5 6"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  up: '<path d="m5 14 7-7 7 7"/>',
  down: '<path d="m5 10 7 7 7-7"/>',
  grip: '<path d="M8 5h.01M16 5h.01M8 12h.01M16 12h.01M8 19h.01M16 19h.01" stroke-width="3"/>',
  replay: '<path d="M5 9a8 8 0 1 1-.4 5M5 3v6h6"/>',
  school: '<path d="M3 21h18M5 21V10m14 11V10M3 10l9-7 9 7m-11 11v-6h4v6m-2-11h.01"/>',
};

const missions = [
  {
    title: 'Sınıfta Demokrasi',
    card: 'Demokrasi Kartı',
    icon: 'democracy',
    intro: 'Aşağıdaki davranışlardan hangileri sınıf başkanının görevine uygundur?',
    mode: '3 davranış seç',
    scenes: [{ file: 'demokrasi', alt: 'Öğrenciler bir masanın etrafında toplanmış ve konuşan arkadaşlarını dinliyor.' }],
    options: [
      'Sınıf adına tek başına karar vermek',
      'Farklı görüşleri dinlemek',
      'Sınıf düzenine yardım etmek',
      'Sadece yakın arkadaşlarına söz vermek',
      'İş birliğini desteklemek',
      'Farklı düşünenleri dışlamak'
    ],
    answer: [1, 2, 4],
    hint: 'Sınıf başkanı herkesi temsil eder. Birlikte çalışmayı düşün.',
    takeaway: 'Demokrasi, farklı görüşleri dinlemeyi gerektirir.'
  },
  {
    title: 'Saygının Farklı Yüzleri',
    card: 'Saygı Kartı',
    icon: 'respect',
    intro: 'İki sınıfın selamlaşmasını karşılaştır.',
    mode: '1 yorum seç',
    scenes: [
      { file: 'selam-ayakta', alt: 'Öğrenciler öğretmenleri sınıfa girince sıralarının yanında ayağa kalkıyor.', caption: 'Ayağa kalkarak selam' },
      { file: 'selam-oturarak', alt: 'Öğrenciler sıralarında oturuyor ve sınıfa giren öğretmenlerini selamlıyor.', caption: 'Oturarak selam' }
    ],
    options: [
      'Saygı göstermek için ayağa kalkmak şarttır.',
      'Farklı selamlar, ortak değer olmadığını gösterir.',
      'İki sınıf da saygı gösterir. Saygının ifadesi değişebilir.'
    ],
    answer: [2],
    hint: 'İki sınıf da öğretmeni selamlıyor. Ortak niyetleri ne olabilir?',
    takeaway: 'Saygı ortak bir değer. Selamlaşma biçimleri değişebilir.'
  },
  {
    title: 'Bir Mendil, İki Ülke',
    card: 'Kültürel Aktarım Kartı',
    icon: 'culture',
    intro: 'İlk kart sabit. Mendil kapmacanın kalan adımlarını doğru sıraya diz.',
    mode: 'Sürükle veya okları kullan',
    scenes: [{ file: 'mendil', alt: 'Okul bahçesinde iki takım karşı karşıya dizilmiş. Ortadaki öğrenci elinde kırmızı bir mendil tutuyor.' }],
    steps: [
      'İki takım karşılıklı çizgilerde dizilir.',
      'Hakem ortada mendili tutar.',
      'İşaretle her takımdan bir oyuncu mendile koşar.',
      'Mendili kapan, ebelenmeden kendi çizgisine dönmeye çalışır.',
      'Sıradaki oyuncularla yeni tur başlar.'
    ],
    hint: 'İşaret verilmeden önce ne olur? Sonra turun nasıl bittiğini düşün.',
    takeaway: 'Oyunu kurallarıyla anlatmak, onu başka ülkelerdeki arkadaşlarınla paylaşmanı sağlar.'
  }
];

const firstMovableIndex = 1;
const soundButton = document.querySelector('#ses');
const scene = document.querySelector('#sahne');
const sceneArea = document.querySelector('#sahne-alani');
const bookUrl = 'kitap/index.html?oyundan=1';
const collection = document.querySelector('#kartlar');
const dialog = document.querySelector('#kart-penceresi');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let earned = 0;
let muted = loadSoundPreference();
let screen = 'intro';
let activeMission = 0;
let order = [];
let pendingReward = false;
let playback = null;
let drag = null;
let keyboardMove = null;

function icon(name) {
  return '<svg class="ico" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">' + icons[name] + '</svg>';
}

function loadSoundPreference() {
  try {
    const saved = localStorage.getItem(SOUND_STORAGE_KEY) ?? localStorage.getItem(LEGACY_STORAGE_KEY);
    return JSON.parse(saved)?.muted === true;
  } catch {
    return false;
  }
}

function saveSoundPreference() {
  try {
    localStorage.setItem(SOUND_STORAGE_KEY, JSON.stringify({ muted }));
  } catch {
    // Playing remains possible when storage is unavailable.
  }
}

function updateSoundButton() {
  const title = muted ? 'Efektler kapalı' : 'Efektler açık';
  soundButton.innerHTML = icon(muted ? 'mute' : 'sound') + '<span>' + title + '</span>';
  soundButton.setAttribute('aria-label', title);
  soundButton.setAttribute('aria-pressed', String(!muted));
}

function stopAudio() {
  if (playback) playback.pause();
  playback = null;
}

function playAudio(name) {
  if (muted) return;
  stopAudio();
  const media = new Audio(ASSETS + 'sesler/' + name + '.wav');
  media.volume = .56;
  playback = media;
  const clear = () => {
    if (playback === media) playback = null;
  };
  media.addEventListener('ended', clear, { once: true });
  media.play().catch(clear);
}

function fitScene() {
  const available = sceneArea.clientHeight;
  const height = scene.offsetHeight;
  if (available && height) scene.style.setProperty('--scene-scale', String(Math.min(1, available / height)));
}

function button(label, action, kind = 'primary', symbol = '') {
  return '<button type="button" class="button ' + kind + '" data-action="' + action + '">' + label + (symbol ? icon(symbol) : '') + '</button>';
}

function mark(mission) {
  return '<span class="mark">' + icon(mission.icon) + '</span>';
}

function renderCollection() {
  document.querySelector('#progress-text').textContent = earned + ' / ' + missions.length + ' kart';
  collection.innerHTML = missions.map((mission, i) => {
    const unlocked = i < earned;
    const next = i === earned;
    const active = next && screen === 'mission' && activeMission === i && !pendingReward;
    const status = unlocked ? 'Tamamlandı' : active ? 'Şu an' : next ? 'Sırada' : 'Bekliyor';
    const title = '<span class="collect-number">' + (i + 1) + '</span>' +
      '<span class="collect-label"><span class="collect-name">' + mission.card.replace(/ Kartı$/, '') +
      '</span><span class="collect-state">' + status + '</span></span>';
    const tone = ' tone-' + i;
    const contents = unlocked ?
      '<button type="button" class="collect-card earned' + tone + '" data-card="' + i + '" aria-haspopup="dialog">' + title + '</button>' :
      '<div class="collect-card' + tone + '">' + title + '</div>';
    return '<li' + (next ? ' aria-current="step"' : '') + '>' + contents + '</li>';
  }).join('');
}

function renderIntro() {
  screen = 'intro';
  scene.innerHTML = '<section class="panel hero" aria-labelledby="sahne-baslik">' +
    '<div class="hero-copy">' +
    '<h1 id="sahne-baslik" tabindex="-1">Kültür Elçisi<span>İki Ülke, Bir Sınıf</span></h1>' +
    '<p class="story">' + story + '</p><div class="actions">' +
    button('Göreve başla', 'start', 'primary', 'arrow') +
    '</div></div>' +
    '<div class="hero-art"><img src="' + ASSETS + 'gorseller/emre.webp" alt="Emre, Türkiye ve Hollanda’dan görüntülerin yer aldığı açık bir gezi albümünü tutuyor." fetchpriority="high"></div></section>';
}

function figure(item, paired) {
  const caption = item.caption ? '<figcaption>' + item.caption + '</figcaption>' : '';
  return '<figure' + (paired ? ' class="paired"' : '') + '><img src="' + ASSETS + 'gorseller/' + item.file +
    '.webp" alt="' + item.alt + '">' + caption + '</figure>';
}

function choices(mission) {
  const many = mission.answer.length > 1;
  return '<fieldset class="options' + (many ? ' multi' : '') + '"><legend class="sr-only">' + mission.mode + '</legend>' +
    mission.options.map((option, i) => '<label class="choice"><input type="' + (many ? 'checkbox' : 'radio') +
      '" name="choice" value="' + i + '"><span>' + option + '</span></label>').join('') + '</fieldset>';
}

function shuffledOrder(steps) {
  const indices = steps.map((step, index) => index);
  do {
    for (let index = indices.length - 1; index > firstMovableIndex; index--) {
      const other = firstMovableIndex + Math.floor(Math.random() * (index - firstMovableIndex + 1));
      [indices[index], indices[other]] = [indices[other], indices[index]];
    }
  } while (indices.every((step, index) => step === index));
  return indices;
}

function orderItems() {
  return order.map((step, index) => {
    const number = index + 1;
    const row = '<li data-row="' + index + '">';
    const position = '<span class="position" aria-hidden="true">' + number + '.</span>';
    const label = missions[activeMission].steps[step];
    if (index < firstMovableIndex) {
      return row + position + '<span style="grid-column: span 2">' + label + '</span>' +
        '<span class="selection-help">Sabit</span></li>';
    }
    const moving = keyboardMove === step;
    return row +
      '<button class="grab" type="button" data-grab="' + index + '" aria-label="' + number + '. kartı taşı" aria-describedby="sirala-yardim" aria-pressed="' + moving + '">' + icon('grip') + '</button>' +
      position + '<span>' + label + '</span>' +
      '<span class="reorder-set"><button class="reorder" type="button" data-move="-1" aria-label="' + number + '. kartı yukarı taşı"' +
      (index === firstMovableIndex ? ' disabled' : '') + '>' + icon('up') + '</button>' +
      '<button class="reorder" type="button" data-move="1" aria-label="' + number + '. kartı aşağı taşı"' +
      (index === order.length - 1 ? ' disabled' : '') + '>' + icon('down') + '</button></span></li>';
  }).join('');
}

function sorting() {
  return '<div class="sr-only" id="tasima-durumu" role="status"></div><p class="sr-only" id="sirala-yardim">Kartı sürükle veya taşıma düğmesine basıp yukarı ve aşağı ok tuşlarını kullan. Sabitlemek için düğmeye yeniden bas.</p>' +
    '<ol class="order" id="sirala">' + orderItems() + '</ol>';
}

function renderMission(i) {
  stopAudio();
  screen = 'mission';
  activeMission = i;
  pendingReward = false;
  keyboardMove = null;
  const mission = missions[i];
  if (mission.steps) order = shuffledOrder(mission.steps);
  scene.innerHTML = '<section class="panel mission tone-' + i + '" aria-labelledby="sahne-baslik">' +
    '<aside class="mission-side" aria-label="Okul sahnesi">' + mission.scenes.map(item => figure(item, mission.scenes.length > 1)).join('') + '</aside>' +
    '<div class="mission-body"><p class="step-kicker">' + icon(mission.icon) + ' Görev ' + (i + 1) + ' / ' + missions.length + '</p>' +
    '<h1 id="sahne-baslik" tabindex="-1">' + mission.title + '</h1><p class="instructions">' + mission.intro + '</p>' +
    '<div class="mission-toolbar"><strong class="mode" id="secim-kurali">' + (mission.steps ? (mission.steps.length - firstMovableIndex) + ' kartı sırala' : mission.answer.length + ' seçenek işaretle') +
    '</strong>' + (mission.steps ? '<span class="selection-help">Sürükle veya okları kullan.</span>' :
      '<span class="selection-help" id="secim-sayaci" aria-live="polite">0 / ' + mission.answer.length + ' seçildi</span>') + '</div>' +
    '<form id="gorev-formu" aria-describedby="secim-kurali">' + (mission.steps ? sorting() : choices(mission)) +
    '<div class="feedback" id="geri-bildirim" aria-live="polite" aria-atomic="true"></div>' +
    '<div class="actions mission-actions" id="gorev-eylemleri"><button class="button primary" type="submit">' +
    'Kontrol et' + icon('check') + '</button></div></form></div></section>';
  if (mission.steps) bindDrag();
  renderCollection();
  focusScene();
}

function focusScene() {
  const heading = document.querySelector('#sahne-baslik');
  heading.focus({ preventScroll: true });
  fitScene();
}

function feedback(message) {
  const feedbackBox = document.querySelector('#geri-bildirim');
  feedbackBox.className = 'feedback error';
  feedbackBox.textContent = message;
  playAudio('ipucu');
}

function completeMission() {
  const mission = missions[activeMission];
  if (!mission || pendingReward) return;
  pendingReward = true;
  earned = activeMission + 1;
  renderCollection();
  document.querySelector('#secim-kurali').parentElement.hidden = true;
  document.querySelector('#gorev-formu fieldset, #sirala').hidden = true;
  document.querySelectorAll('#gorev-formu input, #gorev-formu [data-grab], #gorev-formu [data-move]').forEach(control => {
    control.disabled = true;
  });
  const feedbackBox = document.querySelector('#geri-bildirim');
  feedbackBox.className = 'feedback reward';
  feedbackBox.innerHTML = mark(mission) + '<span><strong>' + mission.card + ' kazanıldı!</strong>' + mission.takeaway + '</span>';
  const nextLabel = earned === missions.length ? 'Kültür dosyasını aç' : 'Sonraki göreve geç';
  const actionArea = document.querySelector('#gorev-eylemleri');
  actionArea.innerHTML = button(nextLabel, 'next', 'primary', earned === missions.length ? 'book' : 'arrow');
  actionArea.querySelector('button').focus({ preventScroll: true });
  fitScene();
  playAudio('kart');
}

function checkMission(event) {
  event.preventDefault();
  if (screen !== 'mission' || pendingReward) return;
  const mission = missions[activeMission];
  if (mission.steps) {
    if (order.every((step, index) => step === index)) completeMission();
    else feedback(mission.hint);
    return;
  }
  const selected = [...event.target.querySelectorAll('input:checked')].map(input => Number(input.value));
  if (selected.length !== mission.answer.length) {
    const countHint = mission.answer.length === 1 ? 'Devam etmek için bir yorum seç.' :
      'Bu görevde ' + mission.answer.length + ' seçenek işaretlemelisin.';
    feedback(countHint);
  } else if (selected.every((answer, i) => answer === mission.answer[i])) {
    completeMission();
  } else {
    feedback(mission.hint);
  }
}

function renderFinal() {
  stopAudio();
  screen = 'final';
  const animate = !reducedMotion.matches;
  const stamps = missions.map((mission, i) => '<li class="tone-' + i + '" style="--slot:' + i + '">' +
    icon(mission.icon) + '<span>' + mission.card + '</span></li>').join('');
  scene.innerHTML = '<section class="panel final" aria-labelledby="sahne-baslik">' +
    '<div class="final-heading"><p class="eyebrow">Üç görev tamamlandı</p>' +
    '<h1 id="sahne-baslik" tabindex="-1">Uluslararası Kültür Elçisi</h1></div>' +
    '<div class="album' + (animate ? ' is-new' : '') + '">' +
    '<div class="album-page"><ul class="album-stamps">' + stamps + '</ul></div>' +
    (animate ? '<div class="cover" aria-hidden="true">' + icon('book') + '</div>' : '') +
    '</div><div class="actions final-actions"><a class="button primary" href="' + bookUrl + '">Kitabı aç' + icon('arrow') + '</a>' +
    button('Yeniden oyna', 'restart', 'text-button', 'replay') + '</div></section>';
  focusScene();
  playAudio('basari');
}

function focusOrder(index, control) {
  const row = document.querySelector('[data-row="' + index + '"]');
  const buttonToFocus = row.querySelector(control + ':not(:disabled)') || row.querySelector('.grab');
  buttonToFocus.focus({ preventScroll: true });
}

function moveRow(from, to, control) {
  if (from === to || from < firstMovableIndex || to < firstMovableIndex || to >= order.length) return;
  const [item] = order.splice(from, 1);
  order.splice(to, 0, item);
  document.querySelector('#sirala').innerHTML = orderItems();
  document.querySelector('#tasima-durumu').textContent = (from + 1) + '. kart ' + (to + 1) + '. sıraya taşındı.';
  focusOrder(to, control);
}

function bindDrag() {
  const list = document.querySelector('#sirala');
  list.addEventListener('pointerdown', event => {
    const handle = event.target.closest('[data-grab]');
    if (!handle || event.button !== 0 || drag || pendingReward) return;
    const row = handle.closest('[data-row]');
    const from = Number(row.dataset.row);
    const scale = scene.getBoundingClientRect().width / scene.offsetWidth || 1;
    drag = { id: event.pointerId, row, from, to: from, startY: event.clientY, scale };
    handle.setPointerCapture(event.pointerId);
  });
  list.addEventListener('pointermove', event => {
    if (!drag || drag.id !== event.pointerId) return;
    const distance = event.clientY - drag.startY;
    if (Math.abs(distance) < 5 && !drag.row.classList.contains('dragging')) return;
    drag.row.classList.add('dragging');
    drag.row.style.transform = 'translateY(' + distance / drag.scale + 'px)';
    const target = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-row]');
    if (target && list.contains(target)) drag.to = Number(target.dataset.row);
    list.querySelector('.drop-point')?.classList.remove('drop-point');
    if (drag.to >= firstMovableIndex && drag.to !== drag.from) {
      list.querySelector('[data-row="' + drag.to + '"]').classList.add('drop-point');
    }
  });
  function finish(event) {
    if (!drag || event.pointerId !== drag.id) return;
    const { row, from, to } = drag;
    drag = null;
    const moved = row.classList.contains('dragging');
    const target = moved && event.type === 'pointerup' ? document.elementFromPoint(event.clientX, event.clientY) : null;
    row.classList.remove('dragging');
    row.style.removeProperty('transform');
    list.querySelector('.drop-point')?.classList.remove('drop-point');
    if (target && list.contains(target)) {
      const targetRow = target.closest('[data-row]');
      const destination = targetRow ? Number(targetRow.dataset.row) : to;
      if (from !== destination) {
        keyboardMove = null;
        moveRow(from, destination, '.grab');
      }
    }
  }
  list.addEventListener('pointerup', finish);
  list.addEventListener('pointercancel', finish);
  list.addEventListener('lostpointercapture', finish);
}

function toggleKeyboardMove(handle) {
  const step = order[Number(handle.dataset.grab)];
  keyboardMove = keyboardMove === step ? null : step;
  document.querySelectorAll('[data-grab]').forEach(button => {
    button.setAttribute('aria-pressed', String(order[Number(button.dataset.grab)] === keyboardMove));
  });
  document.querySelector('#tasima-durumu').textContent = keyboardMove === null ?
    'Kart yerine yerleştirildi.' : 'Kart seçildi. Yukarı ve aşağı ok tuşlarıyla taşı.';
}

scene.addEventListener('keydown', event => {
  const handle = event.target.closest('[data-grab]');
  if (!handle || pendingReward) return;
  const from = Number(handle.dataset.grab);
  if (order[from] !== keyboardMove) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    toggleKeyboardMove(handle);
  } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
    event.preventDefault();
    moveRow(from, from + (event.key === 'ArrowUp' ? -1 : 1), '.grab');
  }
});

scene.addEventListener('input', event => {
  if (event.target.name === 'choice') {
    const count = scene.querySelectorAll('input:checked').length;
    document.querySelector('#secim-sayaci').textContent = count + ' / ' + missions[activeMission].answer.length + ' seçildi';
  }
});

scene.addEventListener('submit', checkMission);

scene.addEventListener('click', event => {
  const control = event.target.closest('button');
  if (!control || control.disabled) return;
  if (control.hasAttribute('data-move')) {
    const from = Number(control.closest('[data-row]').dataset.row);
    const direction = Number(control.dataset.move);
    keyboardMove = null;
    moveRow(from, from + direction, '[data-move="' + direction + '"]');
  } else if (control.hasAttribute('data-grab') && event.detail === 0) {
    toggleKeyboardMove(control);
  } else if (control.dataset.action === 'start') {
    renderMission(activeMission);
  } else if (control.dataset.action === 'next' && pendingReward) {
    if (earned === missions.length) renderFinal();
    else renderMission(earned);
  } else if (control.dataset.action === 'restart') {
    restartGame();
    focusScene();
  }
});

function restartGame() {
  stopAudio();
  if (dialog.open) dialog.close();
  earned = 0;
  activeMission = 0;
  pendingReward = false;
  drag = null;
  keyboardMove = null;
  renderIntro();
  renderCollection();
  fitScene();
}

window.addEventListener('pageshow', event => {
  if (event.persisted) restartGame();
});

collection.addEventListener('click', event => {
  const control = event.target.closest('[data-card]');
  if (!control || dialog.open) return;
  const i = Number(control.dataset.card);
  if (i < 0 || i >= earned) return;
  const mission = missions[i];
  document.querySelector('#kart-icerik').innerHTML = '<div class="tone-' + i + '">' + mark(mission) +
    '<h2 id="kart-baslik">' + mission.card + '</h2><p>' + mission.takeaway + '</p></div>';
  dialog.showModal();
});

soundButton.addEventListener('click', () => {
  muted = !muted;
  if (muted) stopAudio();
  updateSoundButton();
  saveSoundPreference();
});

document.querySelector('#game-icon').innerHTML = icon('school');
updateSoundButton();
renderCollection();
renderIntro();

if ('ResizeObserver' in window) {
  const sceneObserver = new ResizeObserver(fitScene);
  sceneObserver.observe(sceneArea);
  sceneObserver.observe(scene);
}
fitScene();
