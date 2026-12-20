"use strict";

const people = { elif: "Elif", can: "Can", zeynep: "Zeynep", narrator: "Dış ses" };

const scenes = [
  {
    title: "Sözümü Kesme!",
    intro: "Elif ve arkadaşları kelime öğrenme yöntemlerini konuşuyor.",
    question: "Kim arkadaşının sözünü kesti?",
    hint: "Arkadaşının sözü bitmeden konuşan öğrenciye tıkla.",
    result: "Can, Elif’in sözünü bitirmesini bekledi ve konuşmak için izin istedi."
  },
  {
    title: "Herkes Aynı Anda Konuşuyor!",
    intro: "Üç öğrencinin de grup çalışması için bir fikri var.",
    question: "Bu iletişim sorununu nasıl çözebiliriz?",
    hint: "Bir öğrenciye tıkla ve sözünü bitirmesini bekle. Sonra başka bir öğrenciye söz ver.",
    result: "Herkes sırayla konuşunca üç fikir de anlaşıldı."
  }
];

const clips = {
  "elif-basla": ["elif", "Ben kelimeleri oyun oynayarak öğreniyorum. Mesela…"],
  "can-araya": ["can", "Benim yöntemim daha güzel!"],
  "soru-1": ["narrator", scenes[0].question],
  "elif-bitir": ["elif", "Ben kelimeleri oyun oynayarak öğreniyorum. Mesela yeni kelimelerle bir eşleştirme oyunu oynuyorum."],
  "can-izin": ["can", "Bir şey ekleyebilir miyim?"],
  "elif-izin": ["elif", "Tabii, seni dinliyorum."],
  "elif-fikir": ["elif", "Yeni kelimeler için resimli kartlar hazırlıyorum."],
  "can-fikir": ["can", "Kelimelerle bir eşleştirme oyunu oynayalım."],
  "zeynep-fikir": ["zeynep", "Kelimeleri kısa bir hikâyede kullanalım."],
  "soru-2": ["narrator", scenes[1].question]
};

const get = id => document.getElementById(id);
const stage = get("stage");
const speech = get("speech");
const stamps = get("stamps");
const hint = get("hint");
const prompt = get("prompt");
const choices = get("choices");
const primary = get("primary");
const replay = get("replay");
const restart = get("restart");
const game = get("game");
const videoIntro = get("video-intro");
const videoStage = get("video-stage");
const video = get("video");
const videoPanel = get("video-panel");
const videoQuestion = get("video-question");
const videoRecovery = get("video-recovery");
const videoPlay = get("video-play");
const completion = get("completion");
const confetti = get("confetti");
const panels = { game, "video-intro": videoIntro, video: videoPanel, completion };
// Nezaket ifadelerini anlatan cümleden sonraki ses aralığı.
const questionTime = 44.2;
let view = "game";
let questionAnswered = false;
let videoFinished = false;
const turns = get("turns");
const sound = get("sound");
const captions = get("captions");
const tabs = [...document.querySelectorAll("button[data-scene]")];
const students = Object.fromEntries([...document.querySelectorAll("[data-person]")]
  .map(button => [button.dataset.person, button]));
const solved = new Set();
const spoken = [];
const playing = new Set();
let scene = 0;
let phase = "ready";
let muted = false;
let captionsOn = true;
let controller = new AbortController();

const status = {
  ready: "Sahneye hazır",
  demo: "Diyalog oynuyor",
  identify: "Öğrenciyi seç",
  choose: "İfadeyi seç",
  fixing: "Düzeltilen sahne oynuyor",
  turn: "Sıradaki öğrenciyi seç",
  speaking: "Öğrenci konuşuyor",
  done: "Sahne çözüldü"
};

function delay(ms, signal) {
  return new Promise(resolve => {
    if (signal.aborted) { resolve(); return; }
    const finish = () => {
      clearTimeout(timer);
      signal.removeEventListener("abort", finish);
      resolve();
    };
    const timer = setTimeout(finish, ms);
    signal.addEventListener("abort", finish, { once: true });
  });
}

function play(file, signal, silentTime = 0) {
  if (signal.aborted) return Promise.resolve();
  if (muted) return delay(silentTime, signal);
  return new Promise(resolve => {
    const audio = new Audio("medya/ses/" + file + ".wav");
    const finish = () => {
      clearTimeout(timeout);
      signal.removeEventListener("abort", cancel);
      playing.delete(audio);
      audio.pause();
      resolve();
    };
    const cancel = () => finish();
    const onError = () => {
      audio.pause();
      clearTimeout(timeout);
      delay(silentTime, signal).then(finish);
    };
    const timeout = setTimeout(finish, 15000);
    audio.addEventListener("ended", finish, { once: true });
    signal.addEventListener("abort", cancel, { once: true });
    playing.add(audio);
    audio.play().catch(onError);
  });
}

function setCaption(person, text) {
  speech.replaceChildren();
  speech.dataset.speaker = person;
  if (people[person]) {
    const label = document.createElement("b");
    label.textContent = people[person];
    speech.append(label);
  }
  speech.append(text);
  speech.hidden = !captionsOn;
}

function clearCaption() {
  speech.hidden = true;
  speech.replaceChildren();
}

function playingStudents(active, interrupt = false) {
  for (const [name, element] of Object.entries(students)) {
    element.classList.toggle("speaking", active.includes(name));
    element.classList.toggle("interrupt", interrupt && name === "can");
  }
}

async function say(file, signal, { interrupt = false, pause = 190 } = {}) {
  if (signal.aborted) return;
  const [person, text] = clips[file];
  setCaption(person, text);
  playingStudents([person], interrupt);
  await play(file, signal, Math.max(1350, text.length * 52));
  if (signal.aborted) return;
  playingStudents([]);
  await delay(pause, signal);
}

function setHint(message, kind = "") {
  hint.textContent = message;
  hint.dataset.kind = kind;
}

function setAction(label, symbol) {
  const icon = document.createElement("span");
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = symbol;
  primary.replaceChildren(label + " ", icon);
}

function update() {
  stage.dataset.phase = phase;
  get("sceneState").lastElementChild.textContent = status[phase];
  get("sceneLabel").textContent = "Sahne " + (scene + 1) + " / " + scenes.length;
  get("progressText").textContent = solved.size + " / " + scenes.length + " çözüldü";
  get("sceneTitle").textContent = scenes[scene].title;
  const busy = ["demo", "fixing", "speaking"].includes(phase);
  replay.hidden = phase === "ready";
  replay.disabled = busy;
  choices.hidden = phase !== "choose";
  turns.hidden = scene !== 1 || !["turn", "speaking", "done"].includes(phase);
  primary.hidden = !["ready", "done"].includes(phase);
  if (phase === "ready") setAction("Sahneyi başlat", "▶");
  if (phase === "done") setAction(scene === scenes.length - 1 ? "Videoya geç" : "Sonraki sahne", "→");
  for (const [name, element] of Object.entries(students)) {
    element.disabled = phase !== "identify" && !(phase === "turn" && !spoken.includes(name));
    element.dataset.done = String(spoken.includes(name));
  }
  updateStages();
}

function updateStages() {
  for (const [index, button] of tabs.entries()) {
    button.disabled = index > 0 && !solved.has(index - 1);
    button.dataset.solved = String(solved.has(index));
    button.firstElementChild.textContent = solved.has(index) ? "✓" : index + 1;
    if (view === "game" && index === scene) button.setAttribute("aria-current", "step");
    else button.removeAttribute("aria-current");
  }
  videoStage.disabled = solved.size < scenes.length;
  videoStage.dataset.solved = String(videoFinished);
  videoStage.firstElementChild.textContent = videoFinished ? "✓" : scenes.length + 1;
  if (view !== "game") videoStage.setAttribute("aria-current", "step");
  else videoStage.removeAttribute("aria-current");
}

function showView(next) {
  if (view === "video" && next !== "video") video.pause();
  view = next;
  for (const [name, panel] of Object.entries(panels)) panel.hidden = name !== view;
  captions.hidden = view !== "game";
  confetti.replaceChildren();
  updateStages();
}

function focusStudent() {
  Object.values(students).find(button => !button.disabled)?.focus({ preventScroll: true });
}

function reset(index, focus = false) {
  controller.abort();
  controller = new AbortController();
  scene = index;
  phase = "ready";
  spoken.length = 0;
  turns.replaceChildren();
  stamps.replaceChildren();
  clearCaption();
  playingStudents([]);
  stage.dataset.scene = String(scene + 1);
  prompt.textContent = scenes[scene].intro;
  setHint("Diyaloğu dinlemek için sahneyi başlat.");
  update();
  if (focus) primary.focus({ preventScroll: true });
}

function complete() {
  const hadCompletedScenes = solved.size === scenes.length;
  solved.add(scene);
  phase = "done";
  clearCaption();
  prompt.textContent = "Sahne çözüldü!";
  setHint(scenes[scene].result, "good");
  update();
  if (!hadCompletedScenes && solved.size === scenes.length) {
    showView("video-intro");
    get("video-intro-title").focus({ preventScroll: true });
    burstConfetti();
  } else {
    primary.focus({ preventScroll: true });
  }
  void play("basari", controller.signal);
}

function openScene(index) {
  if (view === "game" && scene === index && phase !== "ready") return;
  showView("game");
  void demo(index);
}

async function demo(index = scene) {
  reset(index);
  const signal = controller.signal;
  phase = "demo";
  setHint("Sınıftaki konuşmaya dikkat et.");
  update();

  if (scene === 0) {
    await say("elif-basla", signal, { pause: 20 });
    await say("can-araya", signal, { interrupt: true });
  } else {
    setCaption("group", "[Üç öğrenci aynı anda konuşuyor.]");
    playingStudents(Object.keys(students));
    for (const mark of ["•••", "···", "•••"]) {
      const item = document.createElement("i");
      item.textContent = mark;
      stamps.append(item);
    }
    await play("ayni-anda", signal, 3200);
    if (signal.aborted) return;
    stamps.replaceChildren();
    playingStudents([]);
    await delay(220, signal);
  }

  if (signal.aborted) return;
  prompt.textContent = scenes[scene].question;
  await say("soru-" + (scene + 1), signal);
  if (signal.aborted) return;
  clearCaption();
  setHint(scenes[scene].hint);
  phase = scene === 0 ? "identify" : "turn";
  update();
  focusStudent();
}

async function correct() {
  const signal = controller.signal;
  phase = "fixing";
  prompt.textContent = "Düzeltilen sahneyi izle.";
  setHint("Can bu kez Elif’in sözünü bitirmesini bekliyor.");
  update();
  await say("elif-bitir", signal);
  await delay(380, signal);
  await say("can-izin", signal);
  await say("elif-izin", signal);
  if (!signal.aborted) complete();
}

async function selectStudent(name) {
  if (phase === "identify") {
    if (name !== "can") {
      const button = students[name];
      button.classList.remove("shake");
      void button.offsetWidth;
      button.classList.add("shake");
      setHint("Bir daha düşün. Elif konuşurken kim araya girdi?", "retry");
      return;
    }
    phase = "choose";
    prompt.textContent = "Can ne söylemeliydi?";
    setHint("Can’ın kibarca söz istemesini sağlayan ifadeyi seç.", "good");
    update();
    choices.querySelector("button").focus({ preventScroll: true });
    return;
  }

  if (phase !== "turn" || spoken.includes(name)) return;
  const signal = controller.signal;
  spoken.push(name);
  const item = document.createElement("li");
  item.textContent = spoken.length + ". " + people[name];
  turns.append(item);
  phase = "speaking";
  setHint(people[name] + " konuşuyor. Sözünü bitirmesini bekle.");
  update();
  await say(name + "-fikir", signal);
  if (signal.aborted) return;
  clearCaption();
  if (spoken.length === 3) complete();
  else {
    phase = "turn";
    setHint("Şimdi henüz konuşmamış bir öğrenciye söz ver.", "good");
    update();
    focusStudent();
  }
}

for (const [name, button] of Object.entries(students)) {
  button.addEventListener("click", () => void selectStudent(name));
}
for (const button of choices.querySelectorAll("button")) {
  button.addEventListener("click", () => {
    if (phase !== "choose") return;
    if (button.dataset.choice === "1") void correct();
    else setHint("Bu söz arkadaşına konuşma sırası vermez. Can nasıl izin isteyebilir?", "retry");
  });
}
for (const [index, button] of tabs.entries()) {
  button.addEventListener("click", () => openScene(index));
}
replay.addEventListener("click", () => void demo());
primary.addEventListener("click", () => {
  if (phase === "ready") void demo();
  else if (phase === "done" && scene + 1 < scenes.length) openScene(scene + 1);
  else if (phase === "done") startVideo();
});

function resetVideo() {
  questionAnswered = false;
  videoFinished = false;
  video.currentTime = 0;
  videoQuestion.hidden = true;
  videoRecovery.hidden = true;
  video.controls = true;
  video.inert = false;
}

function startVideo() {
  if (solved.size !== scenes.length || view === "video") return;
  controller.abort();
  controller = new AbortController();
  if (videoFinished) resetVideo();
  video.muted = muted;
  showView("video");
  if (videoQuestion.hidden) {
    get("video-title").focus({ preventScroll: true });
    void playVideo();
  } else {
    get("question-done").focus({ preventScroll: true });
  }
}

async function playVideo() {
  if (videoPanel.hidden || !videoQuestion.hidden) return;
  videoRecovery.hidden = true;
  const signal = controller.signal;
  try {
    await video.play();
  } catch {
    if (signal.aborted || videoPanel.hidden || !videoQuestion.hidden) return;
    get("video-status").textContent = video.error
      ? "Video yüklenemedi. 1.mp4 dosyasının oyun klasöründe olduğundan emin ol."
      : "Videoyu başlatmak için oynat düğmesine bas.";
    videoRecovery.hidden = false;
    videoPlay.focus({ preventScroll: true });
  }
}

function showVideoQuestion() {
  if (videoPanel.hidden || questionAnswered || !(video.currentTime >= questionTime)) return;
  video.pause();
  if (!videoQuestion.hidden) return;
  videoQuestion.hidden = false;
  videoRecovery.hidden = true;
  video.controls = false;
  video.inert = true;
  video.currentTime = questionTime;
  if (document.fullscreenElement === video) void document.exitFullscreen().catch(() => {});
  get("question-done").focus({ preventScroll: true });
}

function burstConfetti() {
  const colors = ["#36916e", "#e9b742", "#d86f57", "#886ab2", "#68a9d5"];
  for (let index = 0; index < 64; index++) {
    const piece = document.createElement("i");
    const side = index % 2 === 0 ? -1 : 1;
    const spread = 60 + Math.random() * 300;
    const spin = side * (95 + Math.random() * 350);
    piece.style.setProperty("--origin", side < 0 ? "42%" : "58%");
    piece.style.setProperty("--color", colors[index % colors.length]);
    piece.style.setProperty("--arc-x", side * spread * .58 + "px");
    piece.style.setProperty("--arc-y", -(65 + Math.random() * 175) + "px");
    piece.style.setProperty("--end-x", side * spread + "px");
    piece.style.setProperty("--spin", spin + "deg");
    piece.style.setProperty("--twice-spin", 2 * spin + "deg");
    piece.style.setProperty("--length", 1350 + Math.random() * 700 + "ms");
    piece.style.setProperty("--delay", Math.random() * 180 + "ms");
    confetti.append(piece);
  }
  const signal = controller.signal;
  void delay(2400, signal).then(() => {
    if (!signal.aborted) confetti.replaceChildren();
  });
}

function celebrate() {
  videoFinished = true;
  showView("completion");
  get("completion-title").focus({ preventScroll: true });
  burstConfetti();
}

videoStage.addEventListener("click", startVideo);
get("start-video").addEventListener("click", startVideo);
videoPlay.addEventListener("click", () => void playVideo());
for (const event of ["timeupdate", "seeking", "play"]) video.addEventListener(event, showVideoQuestion);
video.addEventListener("ended", () => {
  if (videoPanel.hidden) return;
  if (questionAnswered) celebrate();
  else showVideoQuestion();
});
get("question-done").addEventListener("click", () => {
  if (videoQuestion.hidden) return;
  questionAnswered = true;
  video.currentTime = questionTime;
  videoQuestion.hidden = true;
  video.controls = true;
  video.inert = false;
  video.focus({ preventScroll: true });
  void playVideo();
});
restart.addEventListener("click", () => {
  resetVideo();
  solved.clear();
  showView("game");
  reset(0, true);
});
sound.addEventListener("click", () => {
  muted = !muted;
  sound.setAttribute("aria-pressed", String(!muted));
  sound.lastElementChild.textContent = muted ? "–" : "✓";
  for (const audio of playing) audio.muted = muted;
  video.muted = muted;
  if (muted && !captionsOn) captions.click();
});
captions.addEventListener("click", () => {
  if (muted && captionsOn) return;
  captionsOn = !captionsOn;
  captions.setAttribute("aria-pressed", String(captionsOn));
  captions.lastElementChild.textContent = captionsOn ? "✓" : "–";
  speech.hidden = !captionsOn || !speech.hasChildNodes();
});

reset(0);
