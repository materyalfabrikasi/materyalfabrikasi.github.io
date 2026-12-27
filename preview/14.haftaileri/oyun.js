"use strict";

const tasks = [
  {
    title: "Kırmadan Konuş", value: "Saygı", icon: "◇", color: "#226f62", plank: "#70d3b3", location: "Sınıf",
    actors: ["Esma", "Güney"],
    steps: [
      {
        context: "Esma sunum için bir video önerir. Güney onun sözünü keser.",
        prompt: "Güney ne demeli?",
        options: [
          ["Önce ben anlatayım.", "Esma’nın sözünü bitirmesine izin ver."],
          ["Sözünü kestim, kusura bakma. Seni dinliyorum."],
          ["Bunu sonra konuşalım.", "Esma’ya şimdi söz ver."]
        ],
        feedback: "Güney, Esma’ya söz verdi."
      },
      {
        context: "Güney videoyu beğenir. Ama video sunum için uzun.",
        prompt: "Güney ne önerebilir?",
        options: [
          ["Video güzel. Kısa bir bölümünü gösterelim mi?"],
          ["Videoyu baştan sona izletelim.", "Sunumun süresini düşün."],
          ["Videoyu çıkaralım. Ben anlatırım.", "Esma’nın videosuna da yer ver."]
        ],
        feedback: "Güney, Esma’nın önerisine sunumda yer verdi."
      }
    ]
  },
  {
    title: "Nasıl Seslenirsin?", value: "Nezaket", icon: "✦", color: "#9b5b17", plank: "#ffd178", location: "Kantin",
    steps: [
      {
        actors: ["Esma", "Mehmet amca"],
        context: "Kantinde sıra karışır. Esma yardım ister.",
        prompt: "Esma nasıl seslensin?",
        options: [
          ["Hey Mehmet, buraya gel!", "Daha nazik seslen."],
          ["Mehmet amca, sıraya bakabilir misiniz?"],
          ["Bu sırayı hemen düzeltin!", "Yardımı nazikçe iste."]
        ],
        feedback: "Esma nazikçe yardım istedi."
      },
      {
        actors: ["Esma", "Aylin Hoca"], location: "Sınıf", room: "teacher",
        context: "Esma’nın çalışmasını bitirmek için beş dakikaya ihtiyacı var.",
        prompt: "Esma nasıl süre istesin?",
        hint: "Öğretmenine “Hocam” diyebilirsin.",
        options: [
          ["Aylin, biraz bekle.", "Öğretmenine uygun bir sözle seslen."],
          ["Bize zaman verin.", "İsteğini soru olarak söyle."],
          ["Hocam, beş dakika daha alabilir miyiz?"]
        ],
        feedback: "Esma nazikçe beş dakika daha istedi."
      }
    ]
  },
  {
    title: "Kapımız Herkese Açık", value: "Dayanışma", icon: "✚", color: "#a94d49", plank: "#f69a8b", location: "Okul bahçesi",
    actors: ["Mina", "Güney", "Esma"],
    steps: [
      {
        context: "Mina basketbol oynamak istiyor. Bazı kuralları bilmiyor.",
        prompt: "Esma, Mina’ya nasıl yardım etsin?",
        options: [
          ["Mina, bu maçı izle.", "Mina’nın da oynamasını sağla."],
          ["Mina, gel. Kuralları gösterelim, sonra oynayalım."],
          ["Mina, kuralları evde öğren.", "Kuralları birlikte deneyin."]
        ],
        feedback: "Mina kuralları deneyerek öğrendi."
      },
      {
        context: "Takımlar kuruluyor. Güney, Mina’nın yerini seçmek istiyor.",
        prompt: "Esma, Mina’ya ne sorsun?",
        options: [
          ["Güney senin yerini seçsin mi?", "Mina’ya kendi seçimini sor."],
          ["Kenarda sayı tutar mısın?", "Mina da oynamak istiyor."],
          ["Mina, nerede oynamak istersin?"]
        ],
        feedback: "Mina nerede oynamak istediğini söyledi."
      }
    ]
  },
  {
    title: "İki Kültür, Ortak Değerler", value: "Uzlaşma", icon: "∞", color: "#60578e", plank: "#c6b6f0", location: "Kütüphane",
    actors: ["Esma", "Mina"], steps: []
  }
];

const comparison = [
  { id: "teacher", label: "Okulunda öğretmenine nasıl seslenirsin?", example: "Esma “Hocam” dedi." },
  { id: "solution", label: "İki arkadaş anlaşamazsa ne yapabilir?", example: "Esma ve Güney’in sunumunu düşün." }
];

const byId = (id) => document.getElementById(id);
const campus = byId("campus");
const campusDescription = "Okul ve bahçedeki uzlaşma köprüsü.";
const panel = byId("panel");
const stages = tasks.map((task) => task.steps.length || comparison.length);
const total = stages.reduce((sum, count) => sum + count, 0);
const achievements = [];
const sounds = Object.fromEntries(["klik", "dogru", "yanlis", "alkis"].map((name) => [name, new Audio(`medya/${name}.wav`)]));
let soundOn = true;
let taskIndex = 0;
let stepIndex = 0;
let solved = false;
let finalForm = null;

function play(name) {
  if (!soundOn) return;
  const sound = sounds[name];
  sound.currentTime = 0;
  sound.play().catch(() => {});
}

function initializeArt() {
  byId("hero-bridge").append(campus);
  tasks.forEach((task, index) => {
    for (let i = 0; i < stages[index]; i++) {
      const plank = document.createElement("i");
      plank.className = "plank";
      plank.style.setProperty("--value-color", task.plank);
      byId("deck").append(plank);
    }
  });
  byId("map-grid").innerHTML = tasks.map((task, index) =>
    `<article class="map-card room room-${index}"><small>${index + 1}. GÖREV · ${task.location}</small><h3>${task.title}</h3></article>`
  ).join("");
  showProgress();
}

function showProgress() {
  const completed = achievements.reduce((sum, count) => sum + count, 0);
  byId("count").textContent = `${completed} / ${total} parça`;
  campus.setAttribute("aria-label", `${campusDescription} ${completed} / ${total} parça hazır.`);
  let index = 0;
  tasks.forEach((task, group) => {
    for (let n = 0; n < stages[group]; n++) {
      byId("deck").children[index++].classList.toggle("on", n < (achievements[group] || 0));
    }
  });
  byId("values").innerHTML = tasks.map((task, index) => {
    const count = achievements[index] || 0;
    const track = Array.from({ length: stages[index] }, (_, i) => `<i class="${i < count ? "on" : ""}"></i>`).join("");
    return `<div class="value" style="--icon-color:${task.color}" aria-label="${task.value}, ${count} / ${stages[index]}"><span class="value-name"><span class="value-icon" aria-hidden="true">${task.icon}</span>${task.value}</span><div class="value-track" aria-hidden="true">${track}</div></div>`;
  }).join("");
}

function renderScene(task, step) {
  const scene = byId("scene");
  scene.className = `location-scene room room-${taskIndex} ${step?.room || ""}`;
  byId("location").textContent = step?.location || task.location;
  byId("cast").textContent = (step?.actors || task.actors).join(" · ");
}

function focusHeading(id) {
  byId(id).focus({ preventScroll: true });
  const target = id === "question" && matchMedia("(max-width: 660px)").matches ? byId("game") : byId(id);
  target.scrollIntoView({ block: "nearest" });
}

function showTask() {
  const task = tasks[taskIndex];
  const step = task.steps[stepIndex];
  solved = false;
  renderScene(task, step);
  const heading = `<p class="step-line"><span>${taskIndex + 1}. GÖREV / ${tasks.length}</span><span>${step ? `SORU ${stepIndex + 1} / ${task.steps.length}` : "KARŞILAŞTIRMA"}</span></p><h2 id="question" tabindex="-1">${task.title}</h2>`;
  if (!step) {
    showComparison(heading);
    return;
  }

  const options = step.options.map(([label], index) =>
    `<button class="choice" draggable="${taskIndex === 0}" type="button" data-index="${index}"><i aria-hidden="true">${"ABC"[index]}</i><span>${label}</span></button>`
  ).join("");
  panel.innerHTML = `${heading}<p class="context">${step.context}</p>
    <div class="bubble" id="bubble"><strong>${step.prompt}</strong>
    ${taskIndex === 0 ? '<span class="placement" id="placement">Bir yanıt seç veya balona sürükle.</span>' : ""}</div>
    <div class="choices">${options}</div><p id="feedback" class="feedback" role="status" aria-atomic="true"></p>
    ${step.hint ? `<details class="tip"><summary>Kültür ipucu</summary><p>${step.hint}</p></details>` : ""}
    <button id="next" class="primary next" type="button" hidden>${stepIndex + 1 < task.steps.length ? "Sonraki soru" : "Sonraki görev"} <span aria-hidden="true">→</span></button>`;

  const choices = [...panel.querySelectorAll(".choice")];
  const bubble = byId("bubble");
  choices.forEach((button, index) => {
    button.addEventListener("click", () => evaluateChoice(step, choices, index));
    if (taskIndex === 0) {
      button.addEventListener("dragstart", (event) => {
        event.dataTransfer.setData("text/plain", String(index));
        event.dataTransfer.effectAllowed = "move";
      });
    }
  });

  if (taskIndex === 0) {
    bubble.addEventListener("dragover", (event) => {
      if (solved) return;
      event.preventDefault();
      bubble.classList.add("over");
    });
    bubble.addEventListener("dragleave", () => bubble.classList.remove("over"));
    bubble.addEventListener("drop", (event) => {
      event.preventDefault();
      bubble.classList.remove("over");
      const index = event.dataTransfer.getData("text/plain");
      if (/^[0-2]$/.test(index)) evaluateChoice(step, choices, Number(index));
    });
  }

  byId("next").addEventListener("click", () => {
    if (!solved) return;
    play("klik");
    stepIndex++;
    if (stepIndex === task.steps.length) {
      taskIndex++;
      stepIndex = 0;
    }
    showTask();
  });
  focusHeading("question");
}

function evaluateChoice(step, choices, index) {
  const button = choices[index];
  if (solved || button.disabled) return;
  const [answer, correction] = step.options[index];
  const feedback = byId("feedback");
  if (correction) {
    button.classList.add("wrong");
    button.disabled = true;
    feedback.textContent = `${correction} Tekrar dene.`;
    choices.find((choice) => !choice.disabled)?.focus({ preventScroll: true });
    play("yanlis");
    return;
  }
  solved = true;
  choices.forEach((choice) => {
    choice.disabled = true;
    choice.draggable = false;
  });
  button.classList.add("right");
  if (taskIndex === 0) byId("placement").textContent = `“${answer}”`;
  feedback.classList.add("success");
  feedback.textContent = step.feedback;
  achievements[taskIndex] = stepIndex + 1;
  showProgress();
  play("dogru");
  byId("next").hidden = false;
  byId("next").focus({ preventScroll: true });
}

function showComparison(heading) {
  panel.innerHTML = `${heading}<p class="context">Kendi okulunu düşün. Kısa cevaplar yaz.</p>
    <form class="compare" id="compare-form">
      <label for="country">Yaşadığın ülke<input id="country" name="country" required maxlength="70" autocomplete="country-name"></label>
      ${comparison.map((item) => `<label for="${item.id}">${item.label}<small id="${item.id}-example">${item.example}</small>
        <textarea id="${item.id}" name="${item.id}" aria-describedby="${item.id}-example" required maxlength="240" rows="2"></textarea></label>`).join("")}
      <p id="compare-feedback" class="feedback" role="status" hidden></p>
      <button class="primary" type="submit">Köprüyü tamamla <span aria-hidden="true">→</span></button>
    </form>`;
  const form = byId("compare-form");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const country = data.get("country").trim();
    const reflections = comparison.map(({ id }) => data.get(id).trim());
    const emptyAnswer = reflections.findIndex((answer) => !answer);
    if (!country || emptyAnswer !== -1) {
      const notice = byId("compare-feedback");
      notice.hidden = false;
      notice.textContent = !country ? "Yaşadığın ülkenin adını yaz." : "Bu soruya kısa bir cevap yaz.";
      byId(!country ? "country" : comparison[emptyAnswer].id).focus();
      return;
    }
    finalForm = { country, reflections };
    achievements[taskIndex] = reflections.length;
    showProgress();
    finishGame();
  });
  focusHeading("question");
}

function finishGame() {
  byId("game").hidden = true;
  byId("finish").hidden = false;
  byId("finish-bridge").append(campus);
  const summary = byId("reflection-summary");
  const title = document.createElement("strong");
  title.textContent = `Türkiye ve ${finalForm.country} hakkında yazdıkların`;
  const list = document.createElement("ul");
  finalForm.reflections.forEach((answer) => {
    const item = document.createElement("li");
    item.textContent = answer;
    list.append(item);
  });
  summary.replaceChildren(title, list);
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (byId("finish").hidden) return;
    campus.classList.add("complete");
    campus.setAttribute("aria-label", `${campusDescription} Köprünün ${total} parçası tamamlandı.`);
  }));
  play("alkis");
  focusHeading("finish-title");
}

byId("sound").addEventListener("click", () => {
  soundOn = !soundOn;
  byId("sound").setAttribute("aria-pressed", String(soundOn));
  byId("sound-label").textContent = soundOn ? "Ses açık" : "Ses kapalı";
  byId("sound").firstElementChild.textContent = soundOn ? "◖))" : "◖×";
  if (soundOn) {
    play("klik");
  } else {
    Object.values(sounds).forEach((sound) => sound.pause());
  }
});

byId("start").addEventListener("click", () => {
  play("klik");
  byId("welcome").hidden = true;
  byId("map").hidden = true;
  byId("game").hidden = false;
  byId("game-bridge").append(campus);
  showTask();
});

byId("restart").addEventListener("click", () => {
  play("klik");
  taskIndex = 0;
  stepIndex = 0;
  finalForm = null;
  achievements.length = 0;
  panel.replaceChildren();
  byId("reflection-summary").replaceChildren();
  campus.classList.remove("complete");
  byId("finish").hidden = true;
  byId("welcome").hidden = false;
  byId("map").hidden = false;
  byId("hero-bridge").append(campus);
  showProgress();
  byId("start").focus();
});

initializeArt();
