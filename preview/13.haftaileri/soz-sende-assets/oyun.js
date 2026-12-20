"use strict";

const assets = "soz-sende-assets/";
const missionTitles = ["Sen mi, Siz mi?", "Nezaket Balonları"];
const courtesyOptions = ["Lütfen", "Teşekkür ederim", "Rica ederim", "Kolay gelsin"];

const missions = [
  [
    {
      id: "arkadas", role: "Sınıf arkadaşı · Efe",
      prompt: "Efe’ye hâlini nasıl sorarsın?",
      options: ["Nasılsınız?", "Nasılsın?"], correct: "Nasılsın?",
      hint: "Sınıf arkadaşımıza samimi bir dille seslenirken “sen” diyebiliriz.",
      reply: "İyiyim, teşekkür ederim! Sen nasılsın?"
    },
    {
      id: "ogretmen", role: "Öğretmen · Selin Öğretmen",
      prompt: "Öğretmeninden kitabı nasıl istersin?",
      options: ["Kitabı verir misiniz?", "Kitabı verir misin?"], correct: "Kitabı verir misiniz?",
      hint: "Öğretmenimize saygımızı göstermek için “siz” diyebiliriz.",
      reply: "Elbette, buyur. Kitap burada."
    },
    {
      id: "mudur", role: "Okul müdürü · Kemal Bey",
      prompt: "Okul müdürüne hâlini nasıl sorarsın?",
      options: ["Bugün nasılsın?", "Bugün nasılsınız?"], correct: "Bugün nasılsınız?",
      hint: "Okul müdürüne hitap ederken “siz” demek saygılı bir seçimdir.",
      reply: "İyiyim, teşekkür ederim. Sana iyi dersler!"
    },
    {
      id: "sira", role: "Sıra arkadaşı · Zeynep",
      prompt: "Zeynep’i oyuna nasıl davet edersin?",
      options: ["Benimle oynar mısın?", "Benimle oynar mısınız?"], correct: "Benimle oynar mısın?",
      hint: "Sıra arkadaşımızla konuşurken “sen” diyebiliriz.",
      reply: "Tabii, oynayalım! İlk sıra senin."
    }
  ],
  [
    {
      id: "kalem", role: "Sınıfta · Kalem isteme",
      prompt: "Kalem isterken cümleyi nasıl bitirirsin?",
      line: "Kalemini ödünç verir misin, …?",
      spoken: "Kalemini ödünç verir misin?",
      options: courtesyOptions, correct: "Lütfen",
      complete: "Kalemini ödünç verir misin, lütfen?",
      hint: "Bir şey isterken kullandığın rica sözünü düşün.",
      reply: "Tabii, buyur. İşin bitince geri verirsin."
    },
    {
      id: "yardim", role: "Sınıfta · Yardım alma",
      prompt: "Arkadaşın soruyu çözmene yardım etti. Ona ne söylersin?",
      line: "Soruyu şimdi anladım. …",
      spoken: "Soruyu şimdi anladım.",
      options: [courtesyOptions[3], courtesyOptions[0], courtesyOptions[1], courtesyOptions[2]],
      correct: "Teşekkür ederim",
      complete: "Soruyu şimdi anladım. Teşekkür ederim!",
      hint: "Biri sana yardım ettiğinde minnettarlığını hangi sözle gösterirsin?",
      reply: "Rica ederim. Beraber daha kolay oldu!"
    },
    {
      id: "rica", role: "Sınıfta · Teşekküre karşılık verme",
      prompt: "Arkadaşın kitabı ödünç verdiğin için teşekkür etti. Nasıl karşılık verirsin?",
      line: "Kitabını ödünç verdiğin için teşekkür ederim.",
      spoken: "Kitabını ödünç verdiğin için teşekkür ederim.",
      options: [courtesyOptions[2], courtesyOptions[1], courtesyOptions[0], courtesyOptions[3]],
      correct: "Rica ederim",
      complete: "Rica ederim.",
      hint: "Sana teşekkür eden birine hangi sözle karşılık verirsin?",
      reply: "Bir sonraki teneffüste kitap hakkında konuşalım!"
    },
    {
      id: "kantin", role: "Kantinde · Çalışana seslenme",
      prompt: "Kantin görevlisi çalışıyor. Ona ne söylemelisin?",
      line: "Merhaba Ayşe abla. …",
      spoken: "Merhaba Ayşe abla.",
      options: [courtesyOptions[0], courtesyOptions[3], courtesyOptions[2], courtesyOptions[1]],
      correct: "Kolay gelsin",
      complete: "Merhaba Ayşe abla. Kolay gelsin!",
      hint: "Çalışan birine işinin kolay olmasını dileyen ifadeyi seç.",
      reply: "Sağ ol, hoş geldin!"
    }
  ]
];

const checkpoints = [
  { at: 15.4, text: "Videoda öğrenciler, okulda çalışan kişilere yakınlık ve saygı göstermek için hangi iki hitap sözünü kullanıyor?" },
  { at: 29.4, text: "Bir arkadaşına, bir öğretmenine ve okul müdürüne nasıl seslenirsin? Her biri için bir örnek ver." }
];

const get = id => document.getElementById(id);
const screens = [...document.querySelectorAll(".screen")];
const routeItems = [...document.querySelectorAll(".route-item")];
const video = get("video");
const score = get("score");
const mute = get("mute");
const figure = get("scene");
const sceneImage = get("scene-image");
const question = get("question");
const bubble = get("drop-bubble");
const bubbleLine = get("bubble-line");
const choices = get("choices");
const feedback = get("feedback");
const next = get("next");

let mission = 0;
let turn = 0;
let stars = 0;
let solved = false;
let muted = false;
let view = "home";
let activeAudio;
let audioContext;
let clipVersion = 0;
let checkpointIndex = 0;
let pendingCheckpoint = false;
let videoStarted = false;
let videoFrame;

function showScreen(id, heading) {
  view = id;
  screens.forEach(screen => { screen.hidden = screen.id !== id; });
  get("route").classList.toggle("is-playing", id !== "home");
  window.scrollTo(0, 0);
  if (heading) get(heading).focus({ preventScroll: true });
}

function updateRoute(stage) {
  routeItems.forEach((item, index) => {
    item.classList.toggle("done", index < stage);
    if (index === stage) item.setAttribute("aria-current", "step");
    else item.removeAttribute("aria-current");
  });
}

function setIcon(button, icon, label) {
  button.querySelector("use").setAttribute("href", "#i-" + icon);
  button.setAttribute("aria-label", label);
  button.title = label;
}

function stopSpeech() {
  clipVersion++;
  if (activeAudio) activeAudio.pause();
  activeAudio = undefined;
  window.speechSynthesis?.cancel();
}

function playClip(path, fallback, after) {
  if (muted) return;
  const version = clipVersion;
  const audio = new Audio(assets + path + ".m4a");
  activeAudio = audio;

  function recover() {
    if (version !== clipVersion || activeAudio !== audio) return;
    activeAudio = undefined;
    if (!window.speechSynthesis) {
      after?.();
      return;
    }
    const speech = new SpeechSynthesisUtterance(fallback);
    speech.lang = "tr-TR";
    speech.rate = 0.91;
    speech.onend = () => { if (version === clipVersion) after?.(); };
    window.speechSynthesis.speak(speech);
  }

  audio.addEventListener("ended", () => {
    if (version !== clipVersion) return;
    activeAudio = undefined;
    after?.();
  }, { once: true });
  audio.addEventListener("error", recover, { once: true });
  audio.play().catch(recover);
}

function soundEffect(balloon) {
  const Context = window.AudioContext || window.webkitAudioContext;
  if (muted || !Context) return;
  try {
    audioContext ||= new Context();
    if (audioContext.state === "suspended") audioContext.resume().catch(() => {});
    const now = audioContext.currentTime;
    const notes = balloon ? [540, 760] : [523, 660, 784];
    notes.forEach((frequency, index) => {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const start = now + index * .075;
      oscillator.type = balloon && index === 0 ? "triangle" : "sine";
      oscillator.frequency.setValueAtTime(frequency, start);
      if (balloon && index === 0) oscillator.frequency.exponentialRampToValueAtTime(150, start + .07);
      gain.gain.setValueAtTime(.001, start);
      gain.gain.exponentialRampToValueAtTime(.085, start + .018);
      gain.gain.exponentialRampToValueAtTime(.001, start + .19);
      oscillator.connect(gain).connect(audioContext.destination);
      oscillator.start(start);
      oscillator.stop(start + .20);
    });
  } catch {
    // A blocked sound effect should never interrupt a scene.
  }
}

function currentScene() {
  return missions[mission][turn];
}

function startGame() {
  mission = 0;
  turn = 0;
  stars = 0;
  checkpointIndex = 0;
  pendingCheckpoint = false;
  videoStarted = false;
  video.pause();
  if (video.readyState) video.currentTime = 0;
  score.textContent = "0 / 8";
  showScreen("play");
  renderScene(true);
}

function playScene() {
  const scene = currentScene();
  stopSpeech();
  if (solved) {
    if (scene.complete) playClip(scene.id + "-sonuc", scene.complete, () => playClip(scene.id + "-yanit", scene.reply));
    else playClip(scene.id + "-yanit", scene.reply);
    return;
  }
  playClip(scene.id + "-soru", scene.prompt, scene.spoken && !solved
    ? () => playClip(scene.id + "-giris", scene.spoken)
    : undefined);
}

function renderScene(newMission) {
  stopSpeech();
  solved = false;
  const scene = currentScene();
  const balloons = mission === 1;
  get("mission-number").textContent = "Görev " + (mission + 1);
  get("mission-title").textContent = missionTitles[mission];
  get("scene-count").textContent = (turn + 1) + " / " + missions[mission].length + " sahne";
  get("scene-label").textContent = scene.role;
  sceneImage.src = assets + scene.id + ".webp";
  sceneImage.className = "";
  void sceneImage.offsetWidth;
  sceneImage.className = "arriving";
  const reaction = new Image();
  reaction.src = assets + scene.id + "-yanit.webp";
  get("reply").hidden = true;
  bubble.className = "drop-bubble " + (balloons ? "line" : "dots");
  bubbleLine.textContent = balloons ? scene.line : "…";
  bubble.setAttribute("aria-label", balloons ? "Diyalog" : "Konuşma balonu. İfadeyi buraya bırak.");
  question.textContent = scene.prompt;
  get("cue").textContent = balloons
    ? "Diyaloğu tamamlayan balona dokun."
    : "İfadeyi konuşma balonuna sürükle veya üzerine dokun.";
  setIcon(get("listen"), "sound", "Sahneyi dinle");
  feedback.className = "feedback";
  feedback.textContent = "";
  next.hidden = true;
  next.firstChild.textContent = turn === 3 ? (balloons ? "Videoya geç " : "2. göreve geç ") : "Sıradaki sahne ";
  choices.className = "choices" + (balloons ? " balloons" : "");
  choices.replaceChildren();
  scene.options.forEach((option, index) => {
    const button = document.createElement("button");
    button.className = "choice" + (balloons ? " balloon" : "");
    button.type = "button";
    button.draggable = !balloons;
    button.style.setProperty("--delay", (-index * .41) + "s");
    if (!balloons) {
      const key = document.createElement("span");
      key.className = "choice-key";
      key.textContent = String.fromCharCode(65 + index);
      key.setAttribute("aria-hidden", "true");
      button.append(key);
    }
    button.append(document.createTextNode(option));
    button.addEventListener("click", () => choose(option, button));
    button.addEventListener("dragstart", event => {
      if (solved || balloons) return event.preventDefault();
      event.dataTransfer.setData("application/x-soz-sende", String(index));
      event.dataTransfer.effectAllowed = "copy";
    });
    button.addEventListener("dragend", () => bubble.classList.remove("dragging"));
    choices.append(button);
  });
  updateRoute(mission);
  (newMission ? get("mission-title") : question).focus({ preventScroll: true });
  if (scene.spoken) playClip(scene.id + "-giris", scene.spoken);
}

function choose(option, button) {
  if (solved) return;
  const scene = currentScene();
  const balloons = mission === 1;
  for (const choice of choices.children) choice.classList.remove("wrong");

  if (option !== scene.correct) {
    button.classList.add("wrong");
    feedback.className = "feedback try";
    feedback.textContent = "Bir daha dene. " + scene.hint;
    return;
  }

  solved = true;
  stars++;
  score.textContent = stars + " / 8";
  for (const choice of choices.children) {
    choice.disabled = true;
    choice.draggable = false;
  }
  button.classList.add(balloons ? "popped" : "correct");
  bubble.className = "drop-bubble filled";
  bubbleLine.textContent = scene.complete || scene.correct;
  get("reply-text").textContent = scene.reply;
  get("reply").hidden = false;
  sceneImage.src = assets + scene.id + "-yanit.webp";
  sceneImage.className = "reacting";
  feedback.className = "feedback good";
  feedback.textContent = "Doğru! Bir yıldız kazandın.";
  next.hidden = false;
  next.focus({ preventScroll: true });
  setIcon(get("listen"), "sound", "Yanıtı yeniden dinle");
  soundEffect(balloons);
  playScene();
}

figure.addEventListener("dragover", event => {
  if (solved || mission !== 0 || !event.dataTransfer.types.includes("application/x-soz-sende")) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = "copy";
  bubble.classList.add("dragging");
});
figure.addEventListener("dragleave", event => {
  if (!figure.contains(event.relatedTarget)) bubble.classList.remove("dragging");
});
figure.addEventListener("drop", event => {
  bubble.classList.remove("dragging");
  const value = event.dataTransfer.getData("application/x-soz-sende");
  if (solved || mission !== 0 || !/^[01]$/.test(value)) return;
  event.preventDefault();
  const index = Number(value);
  choose(currentScene().options[index], choices.children[index]);
});

function nextScene() {
  if (!solved) return;
  if (turn < missions[mission].length - 1) {
    turn++;
    renderScene(false);
  } else if (mission === 0) {
    mission++;
    turn = 0;
    renderScene(true);
  } else {
    enterVideo();
  }
}

function enterVideo() {
  stopSpeech();
  showScreen("video-screen", "video-title");
  updateRoute(2);
  updateVideo();
  playVideo();
}

function playVideo() {
  if (pendingCheckpoint) return;
  const error = get("video-error");
  error.hidden = true;
  video.play().catch(problem => {
    if (problem.name === "AbortError" || view !== "video-screen") return;
    updateVideo();
    if (problem.name === "NotAllowedError") get("video-start").focus({ preventScroll: true });
    else reportVideoError();
  });
}

function reportVideoError() {
  const error = get("video-error");
  error.textContent = "Video açılamadı. 1.mp4 dosyasının index.html ile aynı klasörde olduğundan emin ol.";
  error.hidden = false;
}

function updateVideo() {
  const progress = get("video-progress");
  const duration = Number.isFinite(video.duration) ? video.duration : 0;
  progress.max = duration || 1;
  progress.value = video.currentTime;
  get("video-time").textContent = timeText(video.currentTime) + (duration ? " / " + timeText(duration) : "");
  get("video-start").hidden = videoStarted || pendingCheckpoint;
  get("toggle-video").disabled = pendingCheckpoint;
  setIcon(get("toggle-video"), video.paused ? "play" : "pause", video.paused ? "Videoyu oynat" : "Videoyu duraklat");
  get("video-count").textContent = checkpointIndex + " / " + checkpoints.length + " soru";
  [...get("markers").children].forEach((mark, index) => mark.classList.toggle("done", index < checkpointIndex));
}

function drawMarkers() {
  const markers = get("markers");
  markers.replaceChildren();
  if (!Number.isFinite(video.duration)) return;
  checkpoints.forEach(({ at }, index) => {
    const mark = document.createElement("span");
    mark.className = "marker" + (index < checkpointIndex ? " done" : "");
    mark.style.left = (at / video.duration * 100) + "%";
    markers.append(mark);
  });
}

function timeText(seconds) {
  const rounded = Math.floor(seconds || 0);
  return Math.floor(rounded / 60) + ":" + String(rounded % 60).padStart(2, "0");
}

function checkVideoTime() {
  if (view !== "video-screen") return;
  const current = checkpoints[checkpointIndex];
  if (!pendingCheckpoint && current && video.currentTime >= current.at) {
    pendingCheckpoint = true;
    video.pause();
    if (Math.abs(video.currentTime - current.at) > .08) video.currentTime = current.at;
    get("watch-info").hidden = true;
    get("video-question").hidden = false;
    get("checkpoint-label").textContent = (checkpointIndex + 1) + ". video sorusu";
    get("checkpoint-text").textContent = current.text;
    get("checkpoint-text").focus({ preventScroll: true });
    updateVideo();
  }
}

function watchVideoFrame() {
  checkVideoTime();
  if (!video.paused && video.requestVideoFrameCallback) {
    videoFrame = video.requestVideoFrameCallback(watchVideoFrame);
  }
}

function resumeVideo() {
  if (!pendingCheckpoint) return;
  checkpointIndex++;
  pendingCheckpoint = false;
  get("video-question").hidden = true;
  get("watch-info").hidden = false;
  updateVideo();
  get("toggle-video").focus({ preventScroll: true });
  playVideo();
}

video.addEventListener("loadedmetadata", () => {
  drawMarkers();
  updateVideo();
});
video.addEventListener("playing", () => {
  videoStarted = true;
  if (video.requestVideoFrameCallback) {
    if (videoFrame !== undefined) video.cancelVideoFrameCallback(videoFrame);
    videoFrame = video.requestVideoFrameCallback(watchVideoFrame);
  }
  updateVideo();
});
video.addEventListener("timeupdate", () => {
  checkVideoTime();
  updateVideo();
});
video.addEventListener("pause", updateVideo);
video.addEventListener("error", reportVideoError);
video.addEventListener("ended", () => {
  if (view !== "video-screen" || checkpointIndex !== checkpoints.length) return;
  showScreen("finish", "finish-title");
  updateRoute(3);
  soundEffect(false);
});

get("start").addEventListener("click", startGame);
get("restart").addEventListener("click", () => {
  score.textContent = "0 / 8";
  updateRoute(-1);
  showScreen("home");
  get("start").focus({ preventScroll: true });
});
get("listen").addEventListener("click", playScene);
get("next").addEventListener("click", nextScene);
get("video-start").addEventListener("click", () => {
  playVideo();
  get("toggle-video").focus({ preventScroll: true });
});
get("toggle-video").addEventListener("click", () => {
  if (video.paused) playVideo();
  else video.pause();
});
get("resume").addEventListener("click", resumeVideo);
mute.addEventListener("click", () => {
  muted = !muted;
  video.muted = muted;
  get("listen").disabled = muted;
  mute.setAttribute("aria-pressed", String(muted));
  setIcon(mute, muted ? "muted" : "sound", muted ? "Sesi aç" : "Sesi kapat");
  if (muted) stopSpeech();
});
