'use strict';

function createClassroom(byId) {
  const map = byId('classroom');
  const pins = byId('pins');
  const mapBack = byId('map-back');
  const markerKey = byId('scene-key');
  const heading = byId('scene-heading');
  const action = byId('action-scene');
  const frames = [...action.querySelectorAll('.action-frame')];
  const controls = byId('scene-controls');
  const before = byId('scene-before');
  const after = byId('scene-after');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let timers = [];
  let currentCase;
  let shownFrame = 0;

  function stop() {
    timers.forEach(timer => clearTimeout(timer));
    timers = [];
    action.classList.remove('playing');
  }

  function showFrame(index, animated = false) {
    frames.forEach((frame, position) => {
      frame.classList.toggle('previous', animated && position === shownFrame && position !== index);
      frame.classList.toggle('visible', position === index);
    });
    shownFrame = index;
    before.setAttribute('aria-pressed', String(index === 0));
    after.setAttribute('aria-pressed', String(index === frames.length - 1));
    action.setAttribute('aria-label', index === 0 ? currentCase.title : currentCase.result);
  }

  function setFrame(index) {
    stop();
    showFrame(index);
  }

  function play() {
    stop();
    if (motion.matches) {
      showFrame(frames.length - 1);
      return;
    }
    showFrame(0);
    const delays = [330, 780, 1260];
    action.classList.add('playing');
    timers = delays.map((delay, index) => setTimeout(() => showFrame(index + 1, true), delay));
  }

  function show(item, complete, animate) {
    stop();
    currentCase = item;
    map.hidden = Boolean(item);
    pins.hidden = Boolean(item);
    markerKey.hidden = Boolean(item);
    mapBack.hidden = !item;
    action.hidden = !item;
    controls.hidden = !item || !complete;
    heading.textContent = item ? 'Olay yeri' : 'Sınıf sahnesi';
    if (!item) return;

    action.style.setProperty('--action-art', 'url("gorseller/' + item.art + '.webp")');
    if (animate) play();
    else showFrame(complete ? frames.length - 1 : 0);
  }

  before.addEventListener('click', () => setFrame(0));
  after.addEventListener('click', () => setFrame(frames.length - 1));
  byId('scene-replay').addEventListener('click', play);
  return { show, play, stop };
}
