const letters = [
  ["A", "Apple", "🍎", "/a/"],
  ["B", "Bear", "🐻", "/b/"],
  ["C", "Cat", "🐱", "/c/"],
  ["D", "Duck", "🦆", "/d/"],
  ["E", "Elephant", "🐘", "/e/"],
  ["F", "Frog", "🐸", "/f/"],
  ["G", "Giraffe", "🦒", "/g/"],
  ["H", "Hippo", "🦛", "/h/"],
  ["I", "Ice cream", "🍦", "/i/"],
  ["J", "Jellyfish", "🪼", "/j/"],
  ["K", "Kite", "🪁", "/k/"],
  ["L", "Lion", "🦁", "/l/"],
  ["M", "Monkey", "🐵", "/m/"],
  ["N", "Nurse", "🧑‍⚕️", "/n/"],
  ["O", "Octopus", "🐙", "/o/"],
  ["P", "Penguin", "🐧", "/p/"],
  ["Q", "Queen", "👸", "/qu/"],
  ["R", "Rabbit", "🐰", "/r/"],
  ["S", "Star", "⭐", "/s/"],
  ["T", "Tiger", "🐯", "/t/"],
  ["U", "Unicorn", "🦄", "/u/"],
  ["V", "Van", "🚐", "/v/"],
  ["W", "Whale", "🐳", "/w/"],
  ["X", "Xylophone", "🪇", "/x/"],
  ["Y", "Yak", "🐂", "/y/"],
  ["Z", "Zebra", "🦓", "/z/"]
];

const homeView = document.querySelector("#homeView");
const lettersPanel = document.querySelector("#lettersPanel");
const letterGrid = document.querySelector("#letterGrid");
const learningCard = document.querySelector("#learningCard");
const learningLetter = document.querySelector("#learningLetter");
const learningWord = document.querySelector("#learningWord");
const learningSound = document.querySelector("#learningSound");
const wordPicture = document.querySelector("#wordPicture");
const completeButton = document.querySelector("#completeButton");
const starCount = document.querySelector("#starCount");
const soundControls = document.querySelectorAll("[data-sound-toggle]");
const toast = document.querySelector("#toast");
const gameModal = document.querySelector("#gameModal");
const gameLetter = document.querySelector("#gameLetter");
const gameOptions = document.querySelector("#gameOptions");
const gameResult = document.querySelector("#gameResult");
let gameAnswer = null;

let activeLetter = null;
let activeChapter = null;
let forestLessonOpen = false;
let soundEnabled = true;
let completed = new Set(JSON.parse(localStorage.getItem("abcCompleted") || "[]"));
let villageDeliveries = new Set(JSON.parse(localStorage.getItem("abcVillageDeliveries") || "[]"));
let treasureClues = new Set(JSON.parse(localStorage.getItem("abcTreasureClues") || "[]"));
let stars = Number(localStorage.getItem("abcStars") || 0);
let musicContext = null;
let musicTimer = null;
let musicStep = 0;
let selectedTeacher = JSON.parse(localStorage.getItem("abcTeacher") || "null");
let pendingTeacher = null;
let pendingAdventureAction = null;

const childrenMelody = [
  261.63, 329.63, 392.00, 329.63,
  293.66, 349.23, 440.00, 349.23,
  261.63, 329.63, 392.00, 523.25,
  440.00, 392.00, 329.63, 293.66
];

function playMusicNote(frequency) {
  if (!musicContext || !soundEnabled) return;
  const now = musicContext.currentTime;
  const oscillator = musicContext.createOscillator();
  const gain = musicContext.createGain();
  oscillator.type = "triangle";
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.018, now + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.46);
  oscillator.connect(gain);
  gain.connect(musicContext.destination);
  oscillator.start(now);
  oscillator.stop(now + 0.48);
}

function startBackgroundMusic() {
  if (!soundEnabled) return;
  if (!musicContext) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    musicContext = new AudioContext();
  }
  if (musicContext.state === "suspended") musicContext.resume();
  if (musicTimer) return;
  playMusicNote(childrenMelody[musicStep]);
  musicTimer = setInterval(() => {
    musicStep = (musicStep + 1) % childrenMelody.length;
    playMusicNote(childrenMelody[musicStep]);
  }, 520);
}

function stopBackgroundMusic() {
  if (musicTimer) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
}

const lionSpeaker = document.querySelector("#lionSpeaker");
const lionSpeech = document.querySelector("#lionSpeech");
let lionGreetingPlayed = false;
let forestStage = 0;
let forestChallengeAnswer = null;
let forestChallengeCorrect = 0;
let narrationVersion = 0;
const characterVoices = {
  leo: { pitch: 1.06, rate: 0.96, preferred: /guy|david|daniel|\bmale\b/i },
  luna: { pitch: 1.12, rate: 0.95, preferred: /aria|jenny|zira|samantha|\bfemale\b/i },
  poppy: { pitch: 1.18, rate: 1, preferred: /jenny|aria|zira|samantha|\bfemale\b/i }
};
if ("speechSynthesis" in window) speechSynthesis.getVoices();

function chooseChildFriendlyVoice(character) {
  const voices = speechSynthesis.getVoices().filter((voice) => /^en(?:-|$)/i.test(voice.lang));
  const preferred = characterVoices[character].preferred;
  return voices.map((voice) => {
    const name = `${voice.name} ${voice.voiceURI}`;
    const natural = /natural|neural|online|enhanced|premium|google/i.test(name);
    return { voice, score: (natural ? 100 : 0) + (preferred.test(name) ? 10 : 0) + (voice.localService ? 1 : 0) };
  }).sort((a, b) => b.score - a.score)[0]?.voice || null;
}

function stopNarration() {
  narrationVersion += 1;
  if ("speechSynthesis" in window) speechSynthesis.cancel();
  lionSpeaker.classList.remove("lion-talking");
}

function speakNarration(message, character = selectedTeacher?.id || "leo", onEnd) {
  if (!soundEnabled) return;
  if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
    showToast("Voice is unavailable in this browser");
    return;
  }
  stopNarration();
  const version = narrationVersion;
  const profile = characterVoices[character] || characterVoices.leo;
  const voice = chooseChildFriendlyVoice(characterVoices[character] ? character : "leo");
  const phrases = message.match(/[^.!?]+[.!?]*/g) || [message];
  phrases.forEach((text, index) => {
    const utterance = new SpeechSynthesisUtterance(text.trim());
    if (voice) utterance.voice = voice;
    utterance.lang = voice?.lang || "en-US";
    utterance.rate = profile.rate + (/[!?]/.test(text) ? 0.03 : 0);
    utterance.pitch = profile.pitch + (/!/.test(text) ? 0.07 : /\?/.test(text) ? 0.04 : 0);
    utterance.volume = 1;
    utterance.onerror = (event) => {
      if (version !== narrationVersion || event.error === "canceled" || event.error === "interrupted") return;
      console.warn("Narration failed:", event.error);
      showToast("Voice could not play. Please try again.");
      stopNarration();
    };
    if (index === phrases.length - 1 && onEnd) {
      utterance.onend = () => {
        if (version === narrationVersion) onEnd();
      };
    }
    speechSynthesis.speak(utterance);
  });
}

function playCharacterGreetings() {
  if (!soundEnabled) return;
  const greetings = [
    ["Roar hello! I'm Benny. Pick a game and let's explore!", "leo"],
    ["Hoo hoo! I'm Fifi. Get ready for a fun surprise!", "luna"],
    ["Hi there! I'm Ruby. The island adventure is this way!", "poppy"]
  ];
  let index = 0;
  function nextGreeting() {
    if (index >= greetings.length) return;
    const [text, character] = greetings[index];
    document.querySelector("#lionSpeech").innerHTML =
      `<span aria-hidden="true">${["🦁", "🦉", "🐰"][index]}</span><b>${text.split(".")[0]}!</b><small>${text.substring(text.indexOf(".") + 1).trim()}</small>`;
    speakNarration(text, character, () => {
      index += 1;
      const version = narrationVersion;
      setTimeout(() => {
        if (version === narrationVersion && soundEnabled) nextGreeting();
      }, 180);
    });
  }
  nextGreeting();
}

function lionTalk(message, bubbleLine) {
  if (!soundEnabled) {
    lionSpeech.innerHTML = `<strong>Benny is ready!</strong><span>Turn on sound to hear me.</span>`;
    return;
  }

  lionSpeech.innerHTML = `<strong>${bubbleLine}</strong>`;
  if ("speechSynthesis" in window && "SpeechSynthesisUtterance" in window) {
    speakNarration(message, "leo", () => lionSpeaker.classList.remove("lion-talking"));
    lionSpeaker.classList.add("lion-talking");
  } else {
    lionSpeaker.classList.remove("lion-talking");
  }

  setTimeout(() => {
    lionSpeech.innerHTML = `<strong>Roar-hello, kids!</strong><span>Let's learn the alphabet!</span>`;
  }, Math.max(3200, message.length * 55));
}

lionSpeaker.addEventListener("click", (event) => {
  event.stopPropagation();
  playCharacterGreetings();
});
lionSpeaker.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    lionSpeaker.click();
  }
});

function openAdventure() {
  requireTeacher(() => showTutorial("letters", () => openChapter(0)));
}

function requireTeacher(action) {
  if (selectedTeacher) {
    action();
    return;
  }
  pendingAdventureAction = action;
  openTeacherSelection();
}

const tutorials = {
  letters: {
    title: "Match & Learn",
    text: "Your teacher will help you match each letter with its sound and word.",
    icon: "🦉",
    steps: ["Choose a letter from the island", "Hear its sound and picture", "Tap I found it to collect a star"]
  },
  math: {
    title: "Math Fun",
    text: "Solve a tiny number puzzle by choosing the right answer.",
    icon: "🐰",
    steps: ["Look at the number puzzle", "Tap one of the answer choices", "Listen and try again if you need to"]
  },
  feelings: {
    title: "Feelings Friend",
    text: "Meet a new feeling and practise naming it with your teacher.",
    icon: "🦁",
    steps: ["Choose a feeling face", "Listen to the feeling word", "Tell someone when you feel that way"]
  },
  animals: {
    title: "Find the Animal",
    text: "Travel across the adventure map and meet each animal guide.",
    icon: "🐘",
    steps: ["Choose an island chapter", "Find the letters in that chapter", "Complete letters to earn chapter stars"]
  }
};
let pendingTutorialAction = null;
function showTutorial(type, action) {
  const tutorial = tutorials[type];
  if (!tutorial) {
    action();
    return;
  }
  pendingTutorialAction = action;
  document.querySelector("#tutorialCharacter").textContent = selectedTeacher?.icon || tutorial.icon;
  document.querySelector("#tutorialTitle").textContent = tutorial.title;
  document.querySelector("#tutorialText").textContent = tutorial.text;
  document.querySelector("#tutorialSteps").innerHTML = tutorial.steps
    .map((step, index) => `<div class="tutorial-step"><b>${index + 1}</b><span>${step}</span></div>`)
    .join("");
  document.querySelector("#tutorialModal").hidden = false;
  speakNarration(`${tutorial.title}. ${tutorial.text}`);
}

function openHome() {
  stopNarration();
  learningCard.hidden = true;
  lettersPanel.hidden = true;
  document.querySelector("#forestStoryModal").hidden = true;
  document.querySelector("#forestBadgeModal").hidden = true;
  document.querySelector("#villageModal").hidden = true;
  document.querySelector("#villageSuccessModal").hidden = true;
  document.querySelector("#treasureModal").hidden = true;
  document.querySelector("#treasureSuccessModal").hidden = true;
  forestLessonOpen = false;
  homeView.hidden = false;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderLetters() {
  letterGrid.innerHTML = "";
  const [start, end] = chapterRanges[activeChapter] || ["A", "Z"];
  const first = letters.findIndex(([letter]) => letter === start);
  const last = letters.findIndex(([letter]) => letter === end);
  letters.slice(first, last + 1).forEach(([letter, word, icon, sound]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "letter-button";
    button.textContent = letter;
    button.setAttribute("aria-label", `Learn ${letter} for ${word}`);
    if (completed.has(letter)) button.classList.add("completed");
    button.addEventListener("click", () => openLetter(letter, word, icon, sound));
    letterGrid.appendChild(button);
  });
  updateProgress();
}

const chapterRanges = [
  ["A", "F"], ["G", "L"], ["M", "R"], ["S", "Z"], ["A", "Z"]
];
const chapterNames = [
  "Alphabet Forest", "Animal Village", "Treasure Island", "Rainbow Mountain", "Alphabet Castle"
];

function openChapter(index) {
  activeChapter = index;
  if (index === 0) {
    openForestStory();
    return;
  }
  if (index === 1) {
    openVillageStory();
    return;
  }
  if (index === 2) {
    openTreasureStory();
    return;
  }
  forestLessonOpen = false;
  renderLetters();
  document.querySelector("#chapterLettersTitle").textContent = chapterNames[index];
  lettersPanel.hidden = false;
  playTone(620, 0.12);
}

function openForestStory() {
  updateForestGuidePortrait();
  const firstMissing = forestLessons.findIndex(([letter]) => !completed.has(letter));
  if (firstMissing === -1) {
    completeForestStory();
    return;
  }
  if (firstMissing <= 2) {
    forestStage = firstMissing;
  } else if (localStorage.getItem("abcForestChallenge") === "passed") {
    forestStage = firstMissing + 1;
  } else {
    forestStage = 3;
  }
  document.querySelector("#forestStoryModal").hidden = false;
  document.querySelector("#forestFeedback").textContent = "";
  document.querySelector("#forestGameOptions").hidden = true;
  document.querySelector("#forestNext").hidden = false;
  updateForestStory();
  const guideName = selectedTeacher?.name || "Benny";
  speakNarration(`Help ${guideName} restore the forest! Six magical letters have disappeared. Your guide needs your help to find them.`);
}

function updateForestGuidePortrait() {
  const portrait = document.querySelector("#forestGuidePortrait");
  if (!portrait) return;
  const files = { leo: "benny.png", luna: "fifi.png", poppy: "ruby.png" };
  const names = { leo: "Benny", luna: "Fifi", poppy: "Ruby" };
  const id = selectedTeacher?.id || "leo";
  portrait.src = `assets/images/${files[id]}`;
  portrait.alt = `${names[id]} the forest guide`;
  document.querySelector("#forestStoryTitle").textContent =
    `Help ${names[id]} restore the forest!`;
}

function forestLessonIndex(stage) {
  return stage <= 2 ? stage : stage - 1;
}

function updateForestStory() {
  const storyCopy = document.querySelector("#forestStoryCopy");
  const next = document.querySelector("#forestNext");
  const guideName = selectedTeacher?.name || "Benny";
  if (forestStage < 3) {
    const letter = forestLessons[forestStage][0];
    const [word, icon] = [
      ["Apple", "🍎"],
      ["Ball", "🏐"],
      ["Cat", "🐱"]
    ][forestStage];
    storyCopy.textContent = `${letter} is for ${word}! ${icon} Help ${guideName} bring this magical letter home.`;
    next.textContent = `Find letter ${letter}`;
  } else if (forestStage === 3) {
    storyCopy.textContent = `Forest challenge! Choose the letter ${guideName} asks for to find all three letters.`;
    next.textContent = "Start the forest challenge";
  } else if (forestStage <= 6) {
    const [letter, word, icon] = forestLessons[forestLessonIndex(forestStage)];
    storyCopy.textContent = `${letter} is for ${word}! ${icon} Help ${guideName} return this final forest letter.`;
    next.textContent = `Find letter ${letter}`;
  } else {
    storyCopy.textContent = "All six forest letters are home. The forest is glowing with magic again!";
    next.hidden = true;
  }
  if (completed.size === 0 && forestStage === 0) {
    storyCopy.textContent =
      `${guideName} discovers six magical letters have disappeared from the forest. Start with A, then follow the roots to F!`;
  }
  updateForestPath();
}

const forestLessons = [
  ["A", "Apple", "🍎", "/a/"],
  ["B", "Ball", "🏐", "/b/"],
  ["C", "Cat", "🐱", "/c/"],
  ["D", "Duck", "🦆", "/d/"],
  ["E", "Elephant", "🐘", "/e/"],
  ["F", "Frog", "🐸", "/f/"]
];

function updateForestPath() {
  document.querySelectorAll("[data-forest-letter]").forEach((node) => {
    node.classList.toggle("found", completed.has(node.dataset.forestLetter));
    node.classList.toggle("next", node.dataset.forestLetter === forestLessons[forestLessonIndex(Math.min(forestStage, 6))]?.[0]);
  });
  document.querySelectorAll("[data-root-letter]").forEach((node) => {
    const letter = node.dataset.rootLetter;
    const index = "ABCDEF".indexOf(letter);
    const challengePassed = localStorage.getItem("abcForestChallenge") === "passed";
    const isAvailable = (completed.has(letter) || index === 0 || completed.has("ABCDEF"[index - 1])) &&
      (index < 3 || challengePassed || completed.has(letter));
    const isNext = forestLessonIndex(Math.min(forestStage, 6)) === index;
    node.classList.toggle("found", completed.has(letter));
    node.classList.toggle("next", isNext && !completed.has(letter));
    node.classList.toggle("locked", !isAvailable);
    node.disabled = !isAvailable;
  });
}

document.querySelectorAll("[data-root-letter]").forEach((node) => {
  node.addEventListener("click", () => {
    const index = "ABCDEF".indexOf(node.dataset.rootLetter);
    forestStage = index <= 2 ? index : index + 1;
    updateForestStory();
    const lesson = forestLessons[index];
    speakNarration(`${lesson[0]} is for ${lesson[1]}. Help ${selectedTeacher?.name || "Benny"} find this letter!`);
    const next = document.querySelector("#forestNext");
    next.textContent = `Find letter ${lesson[0]}`;
  });
});

function openLetter(letter, word, icon, sound) {
  activeLetter = letter;
  learningLetter.textContent = letter;
  learningWord.textContent = word;
  learningSound.textContent = `${letter} says ${sound}`;
  wordPicture.textContent = icon;
  learningCard.hidden = false;
  completeButton.disabled = false;
  completeButton.querySelector("span:first-child").textContent =
    completed.has(letter) ? "Completed!" : "I found it!";
  playTone(440, 0.08);
  if (forestLessonOpen) {
    document.querySelector("#forestStoryModal").hidden = true;
  }
}

function updateProgress() {
  starCount.textContent = stars;
  document.querySelector("#homeProgressText").textContent = `${completed.size} of 26 letters`;
  localStorage.setItem("abcStars", String(stars));
  localStorage.setItem("abcCompleted", JSON.stringify([...completed]));

  updateHomeProgress();
}

function updateHomeProgress() {
  document.querySelectorAll("[data-home-chapter]").forEach((destination) => {
    const chapterIndex = Number(destination.dataset.homeChapter);
    const locked = !arePreviousChaptersComplete(chapterIndex);
    const complete = isChapterComplete(chapterIndex);
    destination.classList.toggle("locked", locked);
    destination.classList.toggle("complete", complete);
    destination.classList.toggle("current", !locked && !complete);
    destination.querySelector("small").textContent =
      complete ? "Done!" : locked ? "Locked" : "Play";
  });
  syncMapCheckpoints();
}

function syncMapCheckpoints() {
  document.querySelectorAll("[data-map-chapter]").forEach((checkpoint) => {
    const chapterIndex = Number(checkpoint.dataset.mapChapter);
    const locked = !arePreviousChaptersComplete(chapterIndex);
    const complete = isChapterComplete(chapterIndex);
    checkpoint.classList.toggle("locked", locked);
    checkpoint.classList.toggle("complete", complete);
    checkpoint.classList.toggle("current", !locked && !complete);
    const lock = checkpoint.querySelector("small");
    if (lock) lock.textContent = locked ? "🔒" : complete ? "✓" : "";
    checkpoint.setAttribute("aria-label", locked ? `${chapterNames[chapterIndex]} is locked` : `Go to ${chapterNames[chapterIndex]}`);
  });
}

function isChapterComplete(index) {
  if (index === 4) return false;
  const [start, end] = chapterRanges[index];
  const first = letters.findIndex(([letter]) => letter === start);
  const last = letters.findIndex(([letter]) => letter === end);
  return letters.slice(first, last + 1).every(([letter]) => completed.has(letter));
}

function arePreviousChaptersComplete(chapterIndex) {
  const chapterEnds = [
    ["A", "F"],
    ["G", "L"],
    ["M", "R"],
    ["S", "Z"]
  ];
  return chapterEnds.slice(0, chapterIndex).every(([start, end]) => {
    const startIndex = letters.findIndex(([letter]) => letter === start);
    const endIndex = letters.findIndex(([letter]) => letter === end);
    return letters.slice(startIndex, endIndex + 1).every(([letter]) => completed.has(letter));
  });
}

function resetProgress() {
  completed = new Set();
  villageDeliveries = new Set();
  treasureClues = new Set();
  stars = 0;
  activeLetter = null;
  learningCard.hidden = true;
  gameModal.hidden = true;
  localStorage.removeItem("abcCompleted");
  localStorage.removeItem("abcStars");
  localStorage.removeItem("abcTeacher");
  localStorage.removeItem("abcBadgeForest");
  localStorage.removeItem("abcForestChallenge");
  localStorage.removeItem("abcVillageDeliveries");
  localStorage.removeItem("abcTreasureClues");
  selectedTeacher = null;
  pendingTeacher = null;
  openHome();
  updateTeacherDisplay();
  renderLetters();
  showToast("All learning progress has been reset");
  playTone(390, 0.12);
}

function openTeacherSelection() {
  pendingTeacher = selectedTeacher;
  const modal = document.querySelector("#teacherModal");
  const confirm = document.querySelector("#teacherConfirm");
  document.querySelectorAll(".teacher-option").forEach((option) => {
    option.classList.toggle("selected", selectedTeacher?.id === option.dataset.teacher);
  });
  confirm.disabled = !pendingTeacher;
  confirm.textContent = pendingTeacher ? `Keep ${pendingTeacher.name}` : "Choose my teacher";
  modal.hidden = false;
}

function updateTeacherDisplay() {
  document.querySelector("#teacherIcon").textContent = selectedTeacher?.icon || "＋";
  document.querySelector("#teacherName").textContent = selectedTeacher?.name || "Teacher";
  updateDialogueTeacher();
}

function updateDialogueTeacher() {
  const dialogueImage = document.querySelector("#dialogueTeacher");
  const label = document.querySelector(".story-narration");
  const files = { leo: "benny.png", luna: "fifi.png", poppy: "ruby.png" };
  const names = { leo: "Benny", luna: "Fifi", poppy: "Ruby" };
  const id = selectedTeacher?.id || "leo";
  if (dialogueImage) {
    dialogueImage.src = `assets/images/${files[id]}`;
    dialogueImage.alt = `${names[id]} the teacher`;
  }
  if (label) {
    label.dataset.speaker = names[id];
  }
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 1800);
}

function playTone(frequency = 440, duration = 0.12) {
  if (!soundEnabled) return;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    const context = new AudioContext();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.08, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + duration);
  } catch (_) {}
}

function speakCurrent() {
  if (!soundEnabled) {
    showToast("Sound is off");
    return;
  }
  const item = (forestLessonOpen ? forestLessons : letters).find(([letter]) => letter === activeLetter);
  if (!item) return;
  const [letter, word, , sound] = item;
  speakNarration(`${letter}. ${letter} says ${sound.replace(/\//g, "")}. ${letter} is for ${word}!`);
}

document.querySelector("#startButton").addEventListener("click", (event) => {
  event.stopPropagation();
  openAdventure();
});
document.querySelectorAll("[data-home-chapter]").forEach((destination) => {
  destination.addEventListener("click", () => {
    const chapterIndex = Number(destination.dataset.homeChapter);
    if (destination.classList.contains("locked")) {
      showToast("Finish the path before it to unlock this place!");
      playTone(180, 0.12);
      return;
    }
    requireTeacher(() => openChapter(chapterIndex));
  });
});

document.querySelectorAll("[data-map-chapter]").forEach((checkpoint) => {
  checkpoint.addEventListener("click", (event) => {
    event.stopPropagation();
    if (checkpoint.classList.contains("locked")) {
      showToast("Finish the earlier island to unlock this place");
      playTone(180, 0.12);
      return;
    }
    const chapterIndex = Number(checkpoint.dataset.mapChapter);
    requireTeacher(() => openChapter(chapterIndex));
  });
});

function showTapCelebration(button) {
  const rect = button.getBoundingClientRect();
  const colors = ["#ffd84d", "#ff7379", "#54bfe8", "#79d69a", "#9b75d4"];
  for (let index = 0; index < 8; index += 1) {
    const particle = document.createElement("span");
    particle.className = "tap-particle";
    particle.textContent = index % 2 === 0 ? "★" : "●";
    particle.style.left = `${rect.left + rect.width / 2}px`;
    particle.style.top = `${rect.top + rect.height / 2}px`;
    particle.style.color = colors[index % colors.length];
    particle.style.setProperty("--particle-x", `${Math.cos(index * Math.PI / 4) * 70}px`);
    particle.style.setProperty("--particle-y", `${Math.sin(index * Math.PI / 4) * 70}px`);
    document.body.appendChild(particle);
    setTimeout(() => particle.remove(), 850);
  }
  playTone(520 + Math.random() * 180, 0.1);
}

document.querySelectorAll(".activity-card").forEach((card) => {
  card.addEventListener("pointerdown", () => {
    card.classList.remove("card-selected");
    void card.offsetWidth;
    card.classList.add("card-selected");
    showTapCelebration(card);
  });
});
document.querySelector("#homeButton").addEventListener("click", openHome);
document.querySelector("#teacherButton").addEventListener("click", openTeacherSelection);
document.querySelector("#closeTeacher").addEventListener("click", () => {
  document.querySelector("#teacherModal").hidden = true;
  pendingAdventureAction = null;
});

document.querySelectorAll(".teacher-option").forEach((option) => {
  option.addEventListener("click", () => {
    pendingTeacher = {
      id: option.dataset.teacher,
      name: option.dataset.name,
      icon: option.dataset.icon
    };
    document.querySelectorAll(".teacher-option").forEach((item) =>
      item.classList.toggle("selected", item === option)
    );
    const confirm = document.querySelector("#teacherConfirm");
    confirm.disabled = false;
    confirm.textContent = `Choose ${pendingTeacher.name}`;
    playTone(560 + [...option.parentElement.children].indexOf(option) * 80, 0.1);
  });
});

document.querySelector("#teacherConfirm").addEventListener("click", () => {
  if (!pendingTeacher) return;
  selectedTeacher = pendingTeacher;
  localStorage.setItem("abcTeacher", JSON.stringify(selectedTeacher));
  updateTeacherDisplay();
  document.querySelector("#teacherModal").hidden = true;
  showToast(`${selectedTeacher.name} is ready to learn with you!`);
  if (pendingAdventureAction) {
    const action = pendingAdventureAction;
    pendingAdventureAction = null;
    action();
  }
});

updateTeacherDisplay();
document.querySelector("#closeTutorial").addEventListener("click", () => {
  document.querySelector("#tutorialModal").hidden = true;
  pendingTutorialAction = null;
  stopNarration();
});
document.querySelector("#tutorialStart").addEventListener("click", () => {
  document.querySelector("#tutorialModal").hidden = true;
  const action = pendingTutorialAction;
  pendingTutorialAction = null;
  if (action) action();
});
document.querySelector("#resetButton").addEventListener("click", () => {
  if (completed.size === 0 && stars === 0) {
    showToast("Your progress is already fresh");
    return;
  }
  if (window.confirm("Reset all stars and completed letters?")) {
    resetProgress();
  }
});
document.querySelector("#closeCard").addEventListener("click", () => {
  learningCard.hidden = true;
  stopNarration();
  if (forestLessonOpen) {
    forestLessonOpen = false;
    openForestStory();
  }
});
document.querySelector("#closeLetters").addEventListener("click", () => {
  lettersPanel.hidden = true;
  stopNarration();
});
document.querySelector("#listenButton").addEventListener("click", speakCurrent);

soundControls.forEach((button) => {
  button.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    soundControls.forEach((control) => {
      control.setAttribute("aria-pressed", String(soundEnabled));
      control.setAttribute("aria-label", soundEnabled ? "Turn sound off" : "Turn sound on");
      if (control.classList.contains("modal-sound")) control.textContent = soundEnabled ? "🔊" : "🔇";
    });
    if (soundEnabled) {
      playTone(600, 0.12);
      startBackgroundMusic();
    } else {
      stopBackgroundMusic();
      stopNarration();
    }
  });
});

document.addEventListener("pointerdown", () => {
  startBackgroundMusic();
  if (!lionGreetingPlayed && homeView && !homeView.hidden) {
    lionGreetingPlayed = true;
    const version = narrationVersion;
    setTimeout(() => {
      const openModal = document.querySelector(".teacher-modal:not([hidden]), .tutorial-modal:not([hidden]), .forest-story-modal:not([hidden]), .badge-modal:not([hidden]), .village-modal:not([hidden]), .learning-card:not([hidden]), .game-modal:not([hidden]), .chapter-letters-modal:not([hidden])");
      if (version === narrationVersion && !openModal && soundEnabled) {
        lionTalk("Hello, kids! I'm Benny. Let's learn the alphabet together!", "Roar-hello, kids!");
      }
    }, 350);
  }
}, { once: true });

completeButton.addEventListener("click", () => {
  if (!activeLetter) return;
  if (!completed.has(activeLetter)) {
    completed.add(activeLetter);
    stars += 1;
    updateProgress();
    completeButton.querySelector("span:first-child").textContent = "Completed!";
    completeButton.classList.add("celebrate");
    starCount.closest(".score-pill").classList.add("celebrate");
    playTone(660, 0.12);
    setTimeout(() => playTone(820, 0.16), 130);
    showToast(`Great job! You found ${activeLetter}!`);
    setTimeout(() => {
      completeButton.classList.remove("celebrate");
      starCount.closest(".score-pill").classList.remove("celebrate");
    }, 550);
  } else {
    showToast(`${activeLetter} is already complete`);
  }
  renderLetters();
  const activeButton = [...letterGrid.children].find(
    (button) => button.textContent === activeLetter
  );
  activeButton?.classList.add("celebrate");
  if (forestLessonOpen) {
    completeButton.disabled = true;
    const lesson = forestLessons.find(([letter]) => letter === activeLetter);
    const forestComplete = forestLessons.every(([letter]) => completed.has(letter));
    const successStory = "Hooray! You found the missing letters! The forest is magical again! You are a Forest Explorer!";
    speakNarration(`Yes! ${lesson[0]} is for ${lesson[1]}!${forestComplete ? ` ${successStory}` : ""}`);
    const foundIndex = "ABCDEF".indexOf(activeLetter);
    if (foundIndex >= 0) {
      forestStage = foundIndex <= 2
        ? foundIndex + 1
        : foundIndex + 2;
    }
    setTimeout(() => {
      if (!forestLessonOpen || learningCard.hidden) return;
      learningCard.hidden = true;
      forestLessonOpen = false;
      updateForestPath();
      if (forestComplete) {
        completeForestStory(false);
      } else {
        document.querySelector("#forestStoryModal").hidden = false;
        updateForestStory();
        document.querySelector("#forestFeedback").textContent = `Yes! ${lesson[0]} is for ${lesson[1]}!`;
      }
    }, 650);
  }
});

document.querySelector("#closeForestStory").addEventListener("click", () => {
  document.querySelector("#forestStoryModal").hidden = true;
  stopNarration();
});

document.querySelector("#forestNext").addEventListener("click", () => {
  if (forestStage < 3 || (forestStage >= 4 && forestStage <= 6)) {
    const item = forestLessons[forestLessonIndex(forestStage)];
    speakNarration(`${item[0]} is for ${item[1]}. ${item[0]}, ${item[1]}!`);
    forestLessonOpen = true;
    openLetter(...item);
  } else if (forestStage === 3) {
    startForestChallenge();
  }
});

function startGame() {
  const candidates = [...letters].sort(() => Math.random() - 0.5).slice(0, 3);
  gameAnswer = candidates[Math.floor(Math.random() * candidates.length)];
  gameLetter.textContent = gameAnswer[0];
  gameResult.textContent = "Which picture starts with this letter?";
  gameOptions.innerHTML = "";
  candidates.forEach((item) => {
    const option = document.createElement("button");
    option.type = "button";
    option.className = "game-option";
    option.textContent = item[2];
    option.setAttribute("aria-label", item[1]);
    option.addEventListener("click", () => {
      if (item[0] === gameAnswer[0]) {
        gameResult.textContent = `Yes! ${gameAnswer[0]} is for ${gameAnswer[1]}!`;
        speakNarration(gameResult.textContent);
        stars += 1;
        updateProgress();
        playTone(760, 0.18);
        showToast("You matched it!");
        setTimeout(startGame, 1100);
      } else {
        gameResult.textContent = "Nice try — choose again!";
        speakNarration(gameResult.textContent);
        playTone(180, 0.12);
      }

    });
    gameOptions.appendChild(option);
  });
  gameModal.hidden = false;
}

function startForestChallenge() {
  document.querySelector("#forestNext").hidden = true;
  const options = document.querySelector("#forestGameOptions");
  options.hidden = false;
  forestChallengeCorrect = 0;
  forestChallengeRound();
}

function forestChallengeRound(narrate = true) {
  const answerItems = [forestLessons[0], forestLessons[1], forestLessons[2]];
  forestChallengeAnswer = answerItems[forestChallengeCorrect % answerItems.length];
  const choices = [forestChallengeAnswer, ...letters.filter((item) =>
    !answerItems.some(([letter]) => letter === item[0])
  ).sort(() => Math.random() - 0.5).slice(0, 2)]
    .sort(() => Math.random() - 0.5);
  const options = document.querySelector("#forestGameOptions");
  options.innerHTML = `<p>Find <strong>${forestChallengeAnswer[1]}</strong>. Which letter does it start with?</p>`;
  choices.forEach((item) => {
    const button = document.createElement("button");
    button.type = "button";
    button.innerHTML = `<b>${item[0]}</b><span>${item[2]}</span>`;
    button.addEventListener("click", () => {
      if (item[0] === forestChallengeAnswer[0]) {
        forestChallengeCorrect += 1;
        playTone(720, 0.14);
        const feedback = `Yes! ${item[0]} is for ${item[1]}!`;
        document.querySelector("#forestFeedback").textContent = feedback;
        options.querySelectorAll("button").forEach((option) => { option.disabled = true; });
        if (forestChallengeCorrect === 3) {
          speakNarration(feedback);
          forestStage = 4;
          localStorage.setItem("abcForestChallenge", "passed");
          options.hidden = true;
          document.querySelector("#forestNext").hidden = false;
          updateForestStory();
        } else {
          const nextAnswer = answerItems[forestChallengeCorrect];
          speakNarration(`${feedback} Find ${nextAnswer[1]}. Which letter does it start with?`);
          setTimeout(() => {
            if (!document.querySelector("#forestStoryModal").hidden && !options.hidden) {
              forestChallengeRound(false);
            }
          }, 700);
        }
      } else {
        playTone(190, 0.12);
        document.querySelector("#forestFeedback").textContent = "Almost! Look again and choose another letter.";
        speakNarration("Almost! Look again and choose another letter.");
      }
    });
    options.appendChild(button);
  });
  if (narrate) {
    speakNarration(`Find ${forestChallengeAnswer[1]}. Which letter does it start with?`);
  }
}

function completeForestStory(narrate = true) {
  if (completed.has("A") && completed.has("B") && completed.has("C") &&
      completed.has("D") && completed.has("E") && completed.has("F")) {
    if (localStorage.getItem("abcBadgeForest") !== "earned") {
      stars += 3;
      localStorage.setItem("abcBadgeForest", "earned");
      updateProgress();
    }
    document.querySelector("#forestStoryModal").hidden = true;
    updateForestGuidePortrait();
    const guide = document.querySelector("#forestGuidePortrait");
    const successGuide = document.querySelector("#forestSuccessGuide");
    successGuide.src = guide.src;
    successGuide.alt = guide.alt.replace("the forest guide", "celebrating");
    document.querySelector("#forestBadgeModal").hidden = false;
    updateForestPath();
    if (narrate) speakNarration("Hooray! You found the missing letters! The forest is magical again! You are a Forest Explorer!");
  }
}

document.querySelector("#forestBadgeContinue").addEventListener("click", () => {
  document.querySelector("#forestBadgeModal").hidden = true;
  openChapter(1);
});
document.querySelector("#closeForestSuccess").addEventListener("click", openHome);

const villageLessons = [
  { letter: "G", friend: "Giraffe", friendIcon: "🦒" },
  { letter: "H", friend: "Hippo", friendIcon: "🦛" },
  { letter: "I", friend: "Iguana", friendIcon: "🦎" },
  { letter: "J", friend: "Jellyfish", friendIcon: "🪼" },
  { letter: "K", friend: "Koala", friendIcon: "🐨" },
  { letter: "L", friend: "Lion", friendIcon: "🦁" }
];
let villageIndex = 0;
let villagePhase = "intro";

function shuffleChoices(items) {
  const choices = [...items];
  for (let index = choices.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [choices[index], choices[swap]] = [choices[swap], choices[index]];
  }
  return choices;
}

function openVillageStory() {
  villageIndex = villageLessons.findIndex(({ letter }) => !villageDeliveries.has(letter));
  if (villageIndex === -1) {
    showVillageSuccess();
    return;
  }
  villagePhase = "intro";
  document.querySelector("#villageModal").hidden = false;
  renderVillageStory();
}

function renderVillageStory() {
  const lesson = villageLessons[villageIndex];
  const item = letters.find(([letter]) => letter === lesson.letter);
  const [, word, icon] = item;
  const progress = document.querySelector("#villageProgress");
  progress.replaceChildren();
  villageLessons.forEach(({ letter }, index) => {
    const marker = document.createElement("span");
    marker.textContent = villageDeliveries.has(letter) ? `${letter}✓` : letter;
    marker.classList.toggle("delivered", villageDeliveries.has(letter));
    marker.classList.toggle("current", index === villageIndex && !villageDeliveries.has(letter));
    marker.setAttribute("aria-label", `${letter}: ${villageDeliveries.has(letter) ? "delivered" : "not delivered"}`);
    progress.appendChild(marker);
  });

  const copy = document.querySelector("#villageCopy");
  const activity = document.querySelector("#villageActivity");
  const prompt = document.querySelector("#villagePrompt");
  const options = document.querySelector("#villageOptions");
  const feedback = document.querySelector("#villageFeedback");
  const next = document.querySelector("#villageNext");
  feedback.textContent = "";
  options.replaceChildren();
  activity.hidden = villagePhase === "intro" || villagePhase === "delivered";
  next.hidden = false;

  if (villagePhase === "intro") {
    copy.textContent = "Fifi has six special letters to deliver to her animal friends, but she has forgotten which letter belongs to each package. Help her match, spell, and deliver!";
    next.textContent = villageDeliveries.size ? "Continue the deliveries" : "Help Fifi deliver";
    speakNarration(copy.textContent, "luna");
    return;
  }
  if (villagePhase === "delivered") {
    copy.textContent = `${lesson.friend} received the ${word} package. Thank you for helping Fifi!`;
    next.textContent = villageDeliveries.size === villageLessons.length ? "Celebrate with the villagers!" : "Deliver the next package";
    speakNarration(copy.textContent, "luna");
    return;
  }

  copy.textContent = `Package ${villageIndex + 1} of 6 · Help Fifi with the letter ${lesson.letter}.`;
  next.hidden = true;
  const choices = shuffleChoices([0, 1, 2].map((offset) => villageLessons[(villageIndex + offset) % villageLessons.length]));
  if (villagePhase === "match") {
    prompt.textContent = `Which picture starts with ${lesson.letter}?`;
  } else if (villagePhase === "spell") {
    prompt.textContent = `${icon} Complete the word: _${word.slice(1).toUpperCase()}`;
  } else {
    prompt.textContent = `${lesson.friend} is waiting for the ${word} package. Who should receive it?`;
  }
  choices.forEach((choice) => {
    const choiceItem = letters.find(([letter]) => letter === choice.letter);
    const button = document.createElement("button");
    button.type = "button";
    const picture = document.createElement("span");
    picture.textContent = villagePhase === "match" ? choiceItem[2] :
      villagePhase === "spell" ? choice.letter : choice.friendIcon;
    button.appendChild(picture);
    const label = villagePhase === "match" ? choiceItem[1] :
      villagePhase === "spell" ? choice.letter : choice.friend;
    if (villagePhase !== "spell") button.appendChild(document.createTextNode(label));
    button.setAttribute("aria-label", label);
    button.addEventListener("click", () => {
      if (choice.letter !== lesson.letter) {
        feedback.textContent = "Almost! Try another one.";
        playTone(190, 0.12);
        speakNarration(feedback.textContent, "luna");
        return;
      }
      button.classList.add("correct");
      options.querySelectorAll("button").forEach((option) => { option.disabled = true; });
      playTone(720, 0.14);
      if (villagePhase === "deliver") {
        villageDeliveries.add(lesson.letter);
        localStorage.setItem("abcVillageDeliveries", JSON.stringify([...villageDeliveries]));
        if (!completed.has(lesson.letter)) {
          completed.add(lesson.letter);
          stars += 1;
        }
        updateProgress();
        villagePhase = "delivered";
        renderVillageStory();
      } else {
        feedback.textContent = villagePhase === "match" ? `Yes! ${lesson.letter} is for ${word}!` : `You spelled ${word}!`;
        next.textContent = villagePhase === "match" ? "Spell the word" : "Deliver the package";
        next.hidden = false;
        speakNarration(feedback.textContent, "luna");
      }
    });
    options.appendChild(button);
  });
  const narration = villagePhase === "spell" ? `Which letter completes ${word}?` : prompt.textContent;
  speakNarration(narration, "luna");
}

function showVillageSuccess() {
  document.querySelector("#villageModal").hidden = true;
  document.querySelector("#villageSuccessModal").hidden = false;
  speakNarration("Hooray! All six packages have been delivered! The villagers are celebrating. Thank you for helping me!", "luna");
}

document.querySelector("#villageNext").addEventListener("click", () => {
  if (villagePhase === "intro") {
    villagePhase = "match";
  } else if (villagePhase === "match") {
    villagePhase = "spell";
  } else if (villagePhase === "spell") {
    villagePhase = "deliver";
  } else if (villagePhase === "delivered") {
    villageIndex = villageLessons.findIndex(({ letter }) => !villageDeliveries.has(letter));
    if (villageIndex === -1) {
      showVillageSuccess();
      return;
    }
    villagePhase = "match";
  }
  renderVillageStory();
});
document.querySelector("#closeVillage").addEventListener("click", openHome);
document.querySelector("#closeVillageSuccess").addEventListener("click", openHome);
document.querySelector("#villageSuccessContinue").addEventListener("click", () => {
  document.querySelector("#villageSuccessModal").hidden = true;
  openChapter(2);
});

const treasureLessons = letters.slice(12, 18);
let treasureIndex = 0;
let treasurePhase = "intro";

function openTreasureStory() {
  treasureIndex = treasureLessons.findIndex(([letter]) => !treasureClues.has(letter));
  if (treasureIndex === -1) {
    showTreasureSuccess();
    return;
  }
  treasurePhase = "intro";
  document.querySelector("#treasureModal").hidden = false;
  renderTreasureStory();
}

function renderTreasureStory() {
  const [letter, word, icon] = treasureLessons[treasureIndex];
  const progress = document.querySelector("#treasureProgress");
  progress.replaceChildren();
  treasureLessons.forEach(([clueLetter], index) => {
    const marker = document.createElement("span");
    const solved = treasureClues.has(clueLetter);
    marker.textContent = solved ? `${clueLetter}✓` : clueLetter;
    marker.classList.toggle("delivered", solved);
    marker.classList.toggle("current", index === treasureIndex && !solved);
    marker.setAttribute("aria-label", `${clueLetter}: ${solved ? "clue solved" : "clue not solved"}`);
    progress.appendChild(marker);
  });

  const copy = document.querySelector("#treasureCopy");
  const activity = document.querySelector("#treasureActivity");
  const prompt = document.querySelector("#treasurePrompt");
  const options = document.querySelector("#treasureOptions");
  const feedback = document.querySelector("#treasureFeedback");
  const next = document.querySelector("#treasureNext");
  feedback.textContent = "";
  options.replaceChildren();
  activity.hidden = treasurePhase === "intro" || treasurePhase === "solved";
  next.hidden = false;

  if (treasurePhase === "intro") {
    copy.textContent = "Ruby found an old treasure map! The chest can only open when we solve its alphabet clues. Help Ruby find the letters M to R!";
    next.textContent = treasureClues.size ? "Continue the treasure hunt" : "Explore Ruby's map";
    speakNarration(copy.textContent, "poppy");
    return;
  }
  if (treasurePhase === "solved") {
    copy.textContent = `You solved the ${letter} clue! ${letter} is for ${word}. The treasure chest is getting closer!`;
    next.textContent = treasureLessons.every(([clueLetter]) => treasureClues.has(clueLetter))
      ? "Open the treasure chest!" : "Find the next clue";
    speakNarration(copy.textContent, "poppy");
    return;
  }

  copy.textContent = `Treasure clue ${treasureIndex + 1} of 6 · ${letter} is for ${word} ${icon}`;
  next.hidden = true;
  let narration;
  if (treasurePhase === "identify") {
    prompt.textContent = `Find the uppercase letter ${letter} on Ruby's map.`;
    narration = prompt.textContent;
  } else if (treasurePhase === "lowercase") {
    prompt.textContent = `Which lowercase letter matches ${letter}?`;
    narration = prompt.textContent;
  } else if (treasurePhase === "missing") {
    const alphabetIndex = letters.findIndex(([item]) => item === letter);
    prompt.textContent = `Which letter is missing? ${letters[alphabetIndex - 1][0]}  _  ${letters[alphabetIndex + 1][0]}`;
    narration = `Which letter is missing? ${letters[alphabetIndex - 1][0]}, blank, ${letters[alphabetIndex + 1][0]}.`;
  } else {
    prompt.textContent = `${icon} Complete the word: _${word.slice(1).toUpperCase()}`;
    narration = `Which letter completes ${word}?`;
  }

  const choices = shuffleChoices([0, 1, 2].map((offset) => treasureLessons[(treasureIndex + offset) % treasureLessons.length][0]));
  choices.forEach((choice) => {
    const button = document.createElement("button");
    button.type = "button";
    const displayed = treasurePhase === "lowercase" ? choice.toLowerCase() : choice;
    button.textContent = displayed;
    button.setAttribute("aria-label", treasurePhase === "lowercase" ? `lowercase ${displayed}` : displayed);
    button.addEventListener("click", () => {
      if (choice !== letter) {
        feedback.textContent = "Almost! Look at the clue and try again.";
        playTone(190, 0.12);
        speakNarration(feedback.textContent, "poppy");
        return;
      }
      button.classList.add("correct");
      options.querySelectorAll("button").forEach((option) => { option.disabled = true; });
      playTone(720, 0.14);
      if (treasurePhase === "word") {
        treasureClues.add(letter);
        localStorage.setItem("abcTreasureClues", JSON.stringify([...treasureClues]));
        if (!completed.has(letter)) {
          completed.add(letter);
          stars += 1;
        }
        updateProgress();
        treasurePhase = "solved";
        renderTreasureStory();
      } else {
        feedback.textContent = treasurePhase === "lowercase"
          ? `Yes! ${letter} matches ${letter.toLowerCase()}!`
          : `Yes! You found ${letter}!`;
        next.textContent = treasurePhase === "identify" ? "Match the little letter"
          : treasurePhase === "lowercase" ? "Find the missing letter" : "Solve the word puzzle";
        next.hidden = false;
        speakNarration(feedback.textContent, "poppy");
      }
    });
    options.appendChild(button);
  });
  speakNarration(narration, "poppy");
}

function showTreasureSuccess() {
  document.querySelector("#treasureModal").hidden = true;
  document.querySelector("#treasureSuccessModal").hidden = false;
  speakNarration("We did it! The treasure chest is open! Look at all the magical alphabet stars!", "poppy");
}

document.querySelector("#treasureNext").addEventListener("click", () => {
  if (treasurePhase === "intro") treasurePhase = "identify";
  else if (treasurePhase === "identify") treasurePhase = "lowercase";
  else if (treasurePhase === "lowercase") treasurePhase = "missing";
  else if (treasurePhase === "missing") treasurePhase = "word";
  else if (treasurePhase === "solved") {
    treasureIndex = treasureLessons.findIndex(([letter]) => !treasureClues.has(letter));
    if (treasureIndex === -1) {
      showTreasureSuccess();
      return;
    }
    treasurePhase = "identify";
  }
  renderTreasureStory();
});
document.querySelector("#closeTreasure").addEventListener("click", openHome);
document.querySelector("#closeTreasureSuccess").addEventListener("click", openHome);
document.querySelector("#treasureSuccessContinue").addEventListener("click", () => {
  document.querySelector("#treasureSuccessModal").hidden = true;
  openChapter(3);
});

document.querySelector("#gameButton").addEventListener("click", () =>
  requireTeacher(() => showTutorial("math", startGame))
);
document.querySelector("#closeGame").addEventListener("click", () => {
  gameModal.hidden = true;
});

learningCard.addEventListener("click", (event) => event.stopPropagation());
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !learningCard.hidden) {
    document.querySelector("#closeCard").click();
  }
});

renderLetters();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

let deferredInstallPrompt = null;
window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
});
