const byId = (id) => document.getElementById(id);
const sceneControls = byId('scene-controls');
const choices = byId('choices');
const feedback = byId('feedback');
const next = byId('next');
const scene = byId('scene');
const sounds = Object.fromEntries(['dogru', 'yanlis'].map((name) => {
  const player = new Audio(`assets/audio/${name}.wav`);
  player.preload = 'auto';
  return [name, player];
}));

let soundOn = true;
let state;
let activeSound;
let touchDrag;
let suppressClick = false;

function stopSound() {
  if (activeSound) activeSound.pause();
}

function playSound(correct) {
  if (!soundOn) return;
  stopSound();
  activeSound = sounds[correct ? 'dogru' : 'yanlis'];
  activeSound.currentTime = 0;
  activeSound.play().catch(() => {
    // Written feedback remains available if browser audio is blocked.
  });
}

byId('sound').addEventListener('click', () => {
  soundOn = !soundOn;
  if (!soundOn) stopSound();
  byId('sound').setAttribute('aria-pressed', soundOn);
  byId('sound-label').textContent = soundOn ? 'Ses açık' : 'Ses kapalı';
});

function renderRoute() {
  byId('route').replaceChildren(...MISSIONS.map((mission, index) => {
    const item = document.createElement('li');
    const icon = document.createElement('span');
    icon.className = 'route-icon';
    const done = state && (index < state.mission || state.done === TOTAL_STEPS);
    icon.textContent = done ? '✓' : String(index + 1);
    if (done) {
      item.className = 'done';
      icon.setAttribute('aria-label', 'Tamamlandı');
    } else if (index === state?.mission) {
      item.setAttribute('aria-current', 'step');
    }
    item.append(icon, mission.title);
    return item;
  }));
}

function progress() {
  byId('progress').value = state.done;
  byId('progress-label').textContent = `${state.done} / ${TOTAL_STEPS} adım`;
}

function illustration(name, description = '') {
  const image = document.createElement('img');
  image.src = `assets/images/${name}.webp`;
  image.width = 768;
  image.height = 512;
  image.alt = description;
  return image;
}

function pictureButton({ key, image, label, description }, handler) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'picture';
  button.dataset.target = key || image;
  button.append(illustration(image, description));
  if (label) {
    const caption = document.createElement('span');
    caption.textContent = label;
    button.append(caption);
  }
  button.addEventListener('click', () => handler(button));
  sceneControls.append(button);
  return button;
}

function bubble(text, handler) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'bubble';
  button.textContent = text;
  button.addEventListener('click', (event) => handler(button, event));
  choices.append(button);
  return button;
}

function setFeedback(message, tone = '') {
  feedback.className = `feedback ${tone}`.trim();
  feedback.textContent = message;
}

function clearError() {
  document.querySelectorAll('.wrong').forEach((button) => button.classList.remove('wrong'));
}

function respond(correct, info, button) {
  clearError();
  playSound(correct);
  if (correct) {
    state.done++;
    progress();
    button.classList.add('correct');
    setFeedback(`✓ Doğru! ${info.correct}`, 'good');
    return;
  }
  button.classList.add('wrong');
  setFeedback(`↺ Tekrar dene. ${info.clue}`, 'retry');
}

function finishStep() {
  state.waiting = true;
  for (const button of [...sceneControls.children, ...choices.children]) button.disabled = true;
  next.hidden = false;
  next.firstChild.textContent = state.done === TOTAL_STEPS ? 'Sonucu gör ' : 'Devam et ';
  next.focus();
}

function checkAnswer(isCorrect, item, button) {
  if (state.waiting) return;
  if (!isCorrect) state.errors++;
  respond(isCorrect, {
    correct: item.correct,
    clue: state.errors > 1 ? item.support : item.clue
  }, button);
  if (!isCorrect) return;
  if (!state.errors) state.first++;
  finishStep();
}

function selectPhrase(key, keyboard) {
  if (state.waiting || state.matched.includes(key)) return;
  const deselect = state.selected === key;
  state.selected = deselect ? null : key;
  clearError();
  updateSelection();
  setFeedback(deselect ? '' : 'Şimdi bu sözü söyleyeceğin kişiyi seç.');
  if (!deselect && keyboard) sceneControls.querySelector('button:not(:disabled)')?.focus();
}

function updateSelection() {
  for (const button of choices.children) {
    if (!button.disabled) button.setAttribute('aria-pressed', state.selected === button.dataset.match);
  }
}

function matchPhrase(key, target) {
  if (state.waiting || state.matched.includes(key) || target.disabled) return;
  const person = PEOPLE.find((entry) => entry.key === key);
  if (!person) return;
  const correct = target.dataset.target === key;
  const phrase = choices.querySelector(`[data-match="${key}"]`);
  if (!correct) state.failedMatches[key] = (state.failedMatches[key] || 0) + 1;
  respond(correct, {
    correct: person.correct,
    clue: state.failedMatches[key] > 1 ? person.support : person.clue
  }, correct ? phrase : target);
  if (!correct) return;
  if (!state.failedMatches[key]) state.first++;
  state.matched.push(key);
  state.selected = null;
  target.disabled = true;
  target.classList.add('matched');
  target.lastElementChild.append(' ✓');
  phrase.setAttribute('aria-pressed', 'false');
  phrase.textContent = `✓ ${person.phrase}`;
  phrase.disabled = true;
  phrase.draggable = false;
  updateSelection();
  if (state.matched.length === PEOPLE.length) finishStep();
  else if (document.activeElement === target || document.activeElement === phrase) {
    choices.querySelector('button:not(:disabled)')?.focus();
  }
}

function matchingControls() {
  for (const person of PEOPLE) {
    const target = pictureButton(person, (button) => {
      if (state.selected) matchPhrase(state.selected, button);
      else setFeedback('Önce bir söz seç.', 'retry');
    });
    target.addEventListener('dragover', (event) => {
      if (target.disabled) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'move';
      target.classList.add('drop-hover');
    });
    target.addEventListener('dragleave', () => target.classList.remove('drop-hover'));
    target.addEventListener('drop', (event) => {
      event.preventDefault();
      target.classList.remove('drop-hover');
      const key = event.dataTransfer.getData('text/plain');
      matchPhrase(key, target);
    });
  }
  for (const index of [2, 0, 3, 1]) {
    const person = PEOPLE[index];
    const phrase = bubble(person.phrase, (_, event) => {
      if (!suppressClick) selectPhrase(person.key, event.detail === 0);
    });
    phrase.dataset.match = person.key;
    phrase.setAttribute('aria-pressed', 'false');
    phrase.draggable = true;
    phrase.addEventListener('dragstart', (event) => {
      if (phrase.disabled) {
        event.preventDefault();
        return;
      }
      event.dataTransfer.setData('text/plain', person.key);
      event.dataTransfer.effectAllowed = 'move';
    });
  }
}

function touchTarget(event) {
  return document.elementFromPoint(event.clientX, event.clientY)?.closest('.picture:not(:disabled)');
}

choices.addEventListener('pointerdown', (event) => {
  const phrase = event.target.closest('[data-match]:not(:disabled)');
  if (event.pointerType !== 'touch' || !phrase) return;
  suppressClick = false;
  touchDrag = { phrase, id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
  phrase.setPointerCapture(event.pointerId);
});
choices.addEventListener('pointermove', (event) => {
  if (touchDrag?.id !== event.pointerId) return;
  touchDrag.moved ||= Math.hypot(event.clientX - touchDrag.x, event.clientY - touchDrag.y) > 9;
  if (!touchDrag.moved) return;
  touchDrag.target?.classList.remove('drop-hover');
  touchDrag.target = touchTarget(event);
  touchDrag.target?.classList.add('drop-hover');
});
choices.addEventListener('pointerup', (event) => {
  if (touchDrag?.id !== event.pointerId) return;
  const drag = touchDrag;
  touchDrag = null;
  drag.target?.classList.remove('drop-hover');
  if (!drag.moved) return;
  suppressClick = true;
  setTimeout(() => { suppressClick = false; }, 500);
  const target = touchTarget(event);
  if (target) matchPhrase(drag.phrase.dataset.match, target);
});
choices.addEventListener('pointercancel', () => {
  touchDrag?.target?.classList.remove('drop-hover');
  touchDrag = null;
});

function renderMission(newMission) {
  const mission = MISSIONS[state.mission];
  byId('step').textContent = `Görev ${state.mission + 1} / ${MISSIONS.length} · ${mission.place}`;
  byId('mission-title').textContent = mission.title;
  state.waiting = false;
  state.errors = 0;
  next.hidden = true;
  setFeedback('');
  choices.replaceChildren();
  sceneControls.replaceChildren();
  scene.replaceChildren();
  sceneControls.hidden = state.mission === 1 || state.mission === 2;
  choices.hidden = state.mission === 0;
  scene.hidden = !sceneControls.hidden;
  byId('play').classList.toggle('dialogue', !scene.hidden);
  const context = byId('context');
  const prompt = byId('prompt');
  const direction = byId('direction');

  if (state.mission === 0) {
    const item = ACTIONS[state.action];
    context.textContent = `Öğretmenin ne diyor? (${state.action + 1}/${ACTIONS.length})`;
    prompt.textContent = `“${item.command}”`;
    direction.textContent = 'Doğru resmi seç.';
    direction.hidden = false;
    const orders = [[1, 0, 3, 2], [2, 3, 0, 1], [2, 0, 1, 3], [0, 2, 3, 1]];
    for (const index of orders[state.action]) {
      const option = ACTIONS[index];
      const button = pictureButton(option, (element) => checkAnswer(option === item, item, element));
      button.setAttribute('aria-describedby', 'prompt direction');
    }
  } else if (state.mission < 3) {
    const item = DIALOGUES[state.mission];
    context.textContent = item.context;
    prompt.textContent = item.prompt;
    direction.hidden = true;
    scene.append(illustration(item.image, item.description));
    item.options.forEach((option, index) => {
      bubble(option, (element) => checkAnswer(index === item.answer, item, element));
    });
  } else {
    context.textContent = '';
    prompt.textContent = 'Her sözü uygun kişiyle eşleştir.';
    direction.textContent = 'Önce sözü, sonra kişiyi seç. Sözü kişinin görseline de sürükleyebilirsin.';
    direction.hidden = false;
    matchingControls();
  }
  renderRoute();
  progress();
  if (newMission) byId('mission-title').focus();
  else prompt.focus();
}

function start() {
  stopSound();
  state = { mission: 0, action: 0, done: 0, first: 0, matched: [], failedMatches: Object.create(null) };
  byId('welcome').hidden = true;
  byId('finish').hidden = true;
  byId('game').hidden = false;
  renderMission(true);
}

function showResult() {
  byId('game').hidden = true;
  byId('finish').hidden = false;
  byId('finished-count').textContent = `${state.done} / ${TOTAL_STEPS}`;
  byId('first-count').textContent = `${state.first} / ${TOTAL_STEPS}`;
  renderRoute();
  byId('finish-title').focus();
}

byId('start').addEventListener('click', start);
byId('again').addEventListener('click', start);
next.addEventListener('click', () => {
  if (!state.waiting) return;
  if (state.done === TOTAL_STEPS) {
    showResult();
  } else if (state.mission === 0 && state.action < ACTIONS.length - 1) {
    state.action++;
    renderMission(false);
  } else {
    state.mission++;
    renderMission(true);
  }
});
renderRoute();
