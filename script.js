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

const alphabetTemplateSets = {
  1: letters.map(([, word, icon]) => [word, icon]),
  2: [
    ["Airplane", "✈️"], ["Boat", "⛵"], ["Car", "🚗"], ["Dolphin", "🐬"],
    ["Eagle", "🦅"], ["Flower", "🌸"], ["Guitar", "🎸"], ["House", "🏠"],
    ["Igloo", "🧊"], ["Juice", "🧃"], ["Koala", "🐨"], ["Lemon", "🍋"],
    ["Moon", "🌙"], ["Nest", "🪺"], ["Orange", "🍊"], ["Pizza", "🍕"],
    ["Quilt", "🧵"], ["Rainbow", "🌈"], ["Sun", "☀️"], ["Truck", "🚚"],
    ["Umbrella", "☂️"], ["Volcano", "🌋"], ["Watch", "⌚"], ["X-ray", "🩻"],
    ["Yacht", "🛥️"], ["Zipper", "🤐"]
  ],
  3: [
    ["Ant", "🐜"], ["Balloon", "🎈"], ["Candle", "🕯️"], ["Drum", "🥁"],
    ["Engine", "🚂"], ["Feather", "🪶"], ["Grapes", "🍇"], ["Hat", "🎩"],
    ["Insect", "🐞"], ["Jacket", "🧥"], ["Key", "🔑"], ["Ladder", "🪜"],
    ["Magnet", "🧲"], ["Noodle", "🍜"], ["Owl", "🦉"], ["Pencil", "✏️"],
    ["Quail", "🐦"], ["Rocket", "🚀"], ["Shell", "🐚"], ["Tent", "⛺"],
    ["UFO", "🛸"], ["Violin", "🎻"], ["Window", "🪟"], ["Xylophone", "🎶"],
    ["Yo-yo", "🪀"], ["Zigzag", "〰️"]
  ]
};

function templateLesson(letter, fallbackWord, fallbackIcon) {
  const index = letters.findIndex(([item]) => item === letter);
  const selected = alphabetTemplateSets[selectedTemplateSet]?.[index];
  return [letter, selected?.[0] || fallbackWord, selected?.[1] || fallbackIcon];
}

function finishFirstLaunchSetup() {
  if (!pendingFirstLaunch || pendingTemplateSelection || !cloudUser) return;
  pendingFirstLaunch = false;
  document.querySelector("#parentModal").hidden = true;
  openTeacherSelection();
}

function restorePendingTemplate(templateSet) {
  if (!pendingFirstLaunch || pendingTemplateSelection) return;
  selectedTemplateSet = templateSet;
  localStorage.setItem("abcAlphabetTemplate", String(selectedTemplateSet));
  updateTemplateOptions();
}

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
let activeLesson = null;
let selectedTemplateSet = Number(localStorage.getItem("abcAlphabetTemplate") || 1);
let activeChapter = null;
let forestLessonOpen = false;
let replayChapter = null;
let replayProgress = new Set();
let replayForestChallengePassed = false;
let soundEnabled = true;
let completed = new Set(JSON.parse(localStorage.getItem("abcCompleted") || "[]"));
let villageDeliveries = new Set(JSON.parse(localStorage.getItem("abcVillageDeliveries") || "[]"));
let treasureClues = new Set(JSON.parse(localStorage.getItem("abcTreasureClues") || "[]"));
let rainbowRestored = new Set(JSON.parse(localStorage.getItem("abcRainbowRestored") || "[]"));
let castleAnswers = new Set(JSON.parse(localStorage.getItem("abcCastleAnswers") || "[]"));
let stars = Number(localStorage.getItem("abcStars") || 0);
let musicContext = null;
let musicTimer = null;
let musicStep = 0;
let musicResumePending = false;
let selectedTeacher = JSON.parse(localStorage.getItem("abcTeacher") || "null");
let pendingTeacher = null;
let pendingFirstLaunch = false;
let pendingTemplateSelection = false;
let pendingAdventureAction = null;
let adventureIntroTimer = null;
let adventureIntroVersion = 0;
let parentChallengeAnswer = null;
let cloudUser = null;
let cloudProfileId = null;
let cloudSaveTimer = null;
let cloudSyncUnavailable = false;
const cloudClient = window.supabase && window.ABC_SUPABASE_CONFIG?.url && window.ABC_SUPABASE_CONFIG?.anonKey
  ? window.supabase.createClient(window.ABC_SUPABASE_CONFIG.url, window.ABC_SUPABASE_CONFIG.anonKey)
  : null;

const childrenMelody = [
  261.63, 329.63, 392.00, 329.63,
  293.66, 349.23, 440.00, 349.23,
  261.63, 329.63, 392.00, 523.25,
  440.00, 392.00, 329.63, 293.66
];
const musicBass = [130.81, 130.81, 146.83, 146.83, 164.81, 164.81, 196, 196];

function playMusicNote(frequency, volume = 0.04, type = "triangle", duration = 0.44) {
  if (!musicContext || !soundEnabled) return;
  const now = musicContext.currentTime;
  const oscillator = musicContext.createOscillator();
  const gain = musicContext.createGain();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  oscillator.connect(gain);
  gain.connect(musicContext.destination);
  oscillator.start(now);
  oscillator.stop(now + duration + 0.02);
}

function startBackgroundMusic() {
  if (!soundEnabled) return;
  if (!musicContext) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    musicContext = new AudioContext();
  }
  if (musicTimer || musicResumePending) return;

  const beginMusic = () => {
    musicResumePending = false;
    if (!soundEnabled || musicTimer) return;
    playMusicNote(childrenMelody[musicStep]);
    playMusicNote(musicBass[Math.floor(musicStep / 2) % musicBass.length], 0.014, "sine", 0.8);
    musicTimer = setInterval(() => {
      musicStep = (musicStep + 1) % childrenMelody.length;
      playMusicNote(childrenMelody[musicStep]);
      if (musicStep % 2 === 0) {
        playMusicNote(musicBass[Math.floor(musicStep / 2) % musicBass.length], 0.014, "sine", 0.8);
      }
    }, 480);
  };

  if (musicContext.state === "suspended") {
    musicResumePending = true;
    musicContext.resume().then(beginMusic).catch(() => {
      musicResumePending = false;
      showToast("Music could not start. Try the sound button again.");
    });
    return;
  }

  beginMusic();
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
  if (!pendingFirstLaunch) {
    pendingAdventureAction = action;
    pendingFirstLaunch = true;
    openParentArea().catch((error) => setCloudStatus(`Could not open parent unlock: ${error.message}`, true));
    return;
  }
  pendingAdventureAction = action;
  openTeacherSelection();
}

const tutorials = {
  letters: {
    title: "Match & Learn",
    text: "Your character will help you match each letter with its sound and word.",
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
    text: "Meet a new feeling and practise naming it with your character.",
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

const adventureIntroCopy = [
  "Benny, Fifi or Ruby has a special mission for you!",
  "A friendly delivery is waiting in the village!",
  "Ruby found a secret clue. Let’s search for treasure!",
  "The rainbow is fading. Let’s bring back its colours!",
  "The final alphabet challenge is ready at the castle!"
];

function finishAdventureIntro(version, action) {
  if (version !== adventureIntroVersion) return;
  clearTimeout(adventureIntroTimer);
  adventureIntroTimer = null;
  document.querySelector("#adventureIntroModal").hidden = true;
  action();
}

function showAdventureIntro(index, action) {
  const modal = document.querySelector("#adventureIntroModal");
  const guide = document.querySelector("#adventureIntroGuide");
  const guideFiles = { leo: "benny.png", luna: "fifi.png", poppy: "ruby.png" };
  const guideNames = { leo: "Benny", luna: "Fifi", poppy: "Ruby" };
  const teacherId = selectedTeacher?.id || "leo";
  const version = ++adventureIntroVersion;

  clearTimeout(adventureIntroTimer);
  document.querySelector("#adventureIntroKicker").textContent = `Chapter ${index + 1} · Intro`;
  document.querySelector("#adventureIntroTitle").textContent = chapterNames[index];
  document.querySelector("#adventureIntroCopy").textContent = adventureIntroCopy[index];
  document.querySelector("#adventureIntroCaption").textContent =
    `${guideNames[teacherId]} is taking you to ${chapterNames[index]}!`;
  guide.src = `assets/images/${guideFiles[teacherId]}`;
  guide.alt = `${guideNames[teacherId]} introducing ${chapterNames[index]}`;
  modal.hidden = false;
  stopNarration();
  speakNarration(`${chapterNames[index]}! ${adventureIntroCopy[index]}`, teacherId);
  adventureIntroTimer = setTimeout(() => finishAdventureIntro(version, action), 5200);
}

function openHome() {
  adventureIntroVersion += 1;
  clearTimeout(adventureIntroTimer);
  adventureIntroTimer = null;
  stopNarration();
  replayChapter = null;
  replayProgress = new Set();
  learningCard.hidden = true;
  lettersPanel.hidden = true;
  document.querySelector("#forestStoryModal").hidden = true;
  document.querySelector("#forestBadgeModal").hidden = true;
  document.querySelector("#villageModal").hidden = true;
  document.querySelector("#villageSuccessModal").hidden = true;
  document.querySelector("#treasureModal").hidden = true;
  document.querySelector("#treasureSuccessModal").hidden = true;
  document.querySelector("#rainbowModal").hidden = true;
  document.querySelector("#rainbowSuccessModal").hidden = true;
  document.querySelector("#castleModal").hidden = true;
  document.querySelector("#castleCertificate").hidden = true;
  document.querySelector("#adventureIntroModal").hidden = true;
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

function openChapter(index, replay = false) {
  if (!replay) replayChapter = null;
  activeChapter = index;
  const chapterAction = [
    openForestStory,
    openVillageStory,
    openTreasureStory,
    openRainbowStory,
    openCastleStory
  ][index];
  if (chapterAction) showAdventureIntro(index, chapterAction);
}

function chapterProgress(index, savedProgress) {
  return replayChapter === index ? replayProgress : savedProgress;
}

function openForestStory() {
  updateForestGuidePortrait();
  const firstMissing = forestLessons.findIndex(([letter]) => !chapterProgress(0, completed).has(letter));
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
  const feedback = document.querySelector("#forestFeedback");
  const guideName = selectedTeacher?.name || "Benny";
  feedback.textContent = "";
  feedback.classList.remove("answer-feedback-correct", "answer-feedback-wrong");
  if (forestStage < 3) {
    const letter = forestLessons[forestStage][0];
    const [, word, icon] = templateLesson(letter, forestLessons[forestStage][1], forestLessons[forestStage][2]);
    storyCopy.textContent = `${letter} is for ${word}! ${icon} Help ${guideName} bring this magical letter home.`;
    next.textContent = `Find letter ${letter}`;
  } else if (forestStage === 3) {
    storyCopy.textContent = `Forest challenge! Choose the letter ${guideName} asks for to find all three letters.`;
    next.textContent = "Start the forest challenge";
  } else if (forestStage <= 6) {
    const forestLesson = forestLessons[forestLessonIndex(forestStage)];
    const [letter, word, icon] = templateLesson(forestLesson[0], forestLesson[1], forestLesson[2]);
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
  const forestProgress = chapterProgress(0, completed);
  document.querySelectorAll("[data-forest-letter]").forEach((node) => {
    const letter = node.dataset.forestLetter;
    const lesson = forestLessons.find(([item]) => item === letter);
    const template = templateLesson(letter, lesson?.[1], lesson?.[2]);
    node.querySelector("small").textContent = template[1];
    node.classList.toggle("found", forestProgress.has(node.dataset.forestLetter));
    node.classList.toggle("next", node.dataset.forestLetter === forestLessons[forestLessonIndex(Math.min(forestStage, 6))]?.[0]);
  });
  document.querySelectorAll("[data-root-letter]").forEach((node) => {
    const letter = node.dataset.rootLetter;
    const index = "ABCDEF".indexOf(letter);
    const lesson = forestLessons[index];
    const template = templateLesson(letter, lesson?.[1], lesson?.[2]);
    node.querySelector("small").textContent = index === 0 ? "Start" : template[1];
    const challengePassed = replayChapter === 0 ? replayForestChallengePassed : localStorage.getItem("abcForestChallenge") === "passed";
    const isAvailable = (forestProgress.has(letter) || index === 0 || forestProgress.has("ABCDEF"[index - 1])) &&
      (index < 3 || challengePassed || forestProgress.has(letter));
    const isNext = forestLessonIndex(Math.min(forestStage, 6)) === index;
    node.classList.toggle("found", forestProgress.has(letter));
    node.classList.toggle("next", isNext && !forestProgress.has(letter));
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
    const template = templateLesson(lesson[0], lesson[1], lesson[2]);
    speakNarration(`${template[0]} is for ${template[1]}. Help ${selectedTeacher?.name || "Benny"} find this letter!`);
    const next = document.querySelector("#forestNext");
    next.textContent = `Find letter ${lesson[0]}`;
  });
});

function openLetter(letter, word, icon, sound) {
  [, word, icon] = templateLesson(letter, word, icon);
  activeLetter = letter;
  activeLesson = { letter, word, icon, sound };
  showLearningCard();
  playTone(440, 0.08);
  if (forestLessonOpen) {
    document.querySelector("#forestStoryModal").hidden = true;
  }
}

function showLearningCard() {
  const { letter, word, icon, sound } = activeLesson;
  learningLetter.textContent = letter;
  learningWord.textContent = word;
  learningSound.textContent = `${letter} says ${sound}`;
  wordPicture.textContent = icon;
  learningCard.hidden = false;
  completeButton.disabled = false;
  completeButton.querySelector("span:first-child").textContent =
    completed.has(letter) && !(forestLessonOpen && replayChapter === 0) ? "Completed!" : "I found it!";
  learningCard.hidden = false;
}

function updateProgress() {
  starCount.textContent = stars;
  document.querySelector("#homeProgressText").textContent = `${completed.size} of 26 letters`;
  localStorage.setItem("abcStars", String(stars));
  localStorage.setItem("abcCompleted", JSON.stringify([...completed]));

  updateHomeProgress();
  scheduleCloudSave();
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
  if (index === 4) return letters.every(([letter]) => castleAnswers.has(letter));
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
  rainbowRestored = new Set();
  castleAnswers = new Set();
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
  localStorage.removeItem("abcRainbowRestored");
  localStorage.removeItem("abcCastleAnswers");
  localStorage.removeItem("abcAlphabetTemplate");
  selectedTemplateSet = 1;
  selectedTeacher = null;
  pendingTeacher = null;
  openHome();
  updateTeacherDisplay();
  updateTemplateOptions();
  updateForestPath();
  renderLetters();
  showToast("All learning progress has been reset");
  playTone(390, 0.12);
  scheduleCloudSave();
}

function openTeacherSelection() {
  pendingTeacher = selectedTeacher;
  const modal = document.querySelector("#teacherModal");
  const confirm = document.querySelector("#teacherConfirm");
  document.querySelectorAll(".teacher-option").forEach((option) => {
    option.classList.toggle("selected", selectedTeacher?.id === option.dataset.teacher);
  });
  confirm.disabled = !pendingTeacher;
  confirm.textContent = pendingTeacher ? `Keep ${pendingTeacher.name}` : "Choose my character";
  modal.hidden = false;
}

function openParentGuide() {
  document.querySelector("#parentGuideModal").hidden = false;
}

function updateTeacherDisplay() {
  document.querySelector("#teacherIcon").textContent = selectedTeacher?.icon || "＋";
  document.querySelector("#teacherName").textContent = selectedTeacher?.name || "Character";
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
    dialogueImage.alt = `${names[id]} the character`;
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

async function openParentArea() {
  if (cloudClient && !cloudUser) {
    const { data, error } = await cloudClient.auth.getSession();
    if (error) {
      setCloudStatus(`Supabase connection failed: ${error.message}`, true);
    } else if (data.session?.user) {
      cloudUser = data.session.user;
      updateCloudAccountControls();
      await loadCloudProgress();
    }
  }
  if (cloudUser && !pendingFirstLaunch) {
    document.querySelector("#parentControls").hidden = false;
    document.querySelector("#parentUnlock").hidden = true;
    document.querySelector("#parentAnswer").disabled = true;
    document.querySelector("#parentModal").hidden = false;
    updateTemplateOptions();
    return;
  }
  const first = Math.floor(Math.random() * 8) + 2;
  const second = Math.floor(Math.random() * 8) + 2;
  parentChallengeAnswer = first + second;
  document.querySelector("#parentQuestion").textContent = `What is ${first} + ${second}?`;
  document.querySelector("#parentAnswer").value = "";
  document.querySelector("#parentAnswer").disabled = false;
  document.querySelector("#parentFeedback").textContent = "";
  document.querySelector("#parentControls").hidden = true;
  document.querySelector("#parentUnlock").hidden = false;
  document.querySelector("#parentModal").hidden = false;
  setTimeout(() => document.querySelector("#parentAnswer").focus(), 0);
}

function updateTemplateOptions() {
  document.querySelectorAll("[data-template-set]").forEach((option) => {
    option.classList.toggle("selected", Number(option.dataset.templateSet) === selectedTemplateSet);
  });
  document.querySelector("#parentTemplateStatus").textContent =
    `Template ${selectedTemplateSet} is selected for alphabet practice.`;
}

function unlockParentArea() {
  const answer = Number(document.querySelector("#parentAnswer").value);
  const feedback = document.querySelector("#parentFeedback");
  if (!Number.isInteger(answer) || answer !== parentChallengeAnswer) {
    feedback.textContent = "That answer is not quite right. Try again.";
    document.querySelector("#parentAnswer").select();
    return;
  }
  feedback.textContent = "Parent controls unlocked.";
  document.querySelector("#parentControls").hidden = false;
  document.querySelector("#parentUnlock").hidden = true;
  document.querySelector("#parentAnswer").disabled = true;
  playTone(720, 0.12);
  if (pendingFirstLaunch) {
    pendingTemplateSelection = true;
    document.querySelector("#parentTemplateStatus").textContent =
      "Parent unlocked. Choose a practice template to continue.";
  }
}

function setCloudStatus(message, isError = false) {
  const status = document.querySelector("#cloudStatus");
  if (!status) return;
  status.textContent = message;
  status.style.color = isError ? "#bd5360" : "#397a62";
}

function cloudSnapshot() {
  return {
    completed: [...completed],
    stars,
    villageDeliveries: [...villageDeliveries],
    treasureClues: [...treasureClues],
    rainbowRestored: [...rainbowRestored],
    castleAnswers: [...castleAnswers],
    alphabetTemplate: selectedTemplateSet,
    badgeForest: localStorage.getItem("abcBadgeForest"),
    forestChallenge: localStorage.getItem("abcForestChallenge")
  };
}

function applyCloudSnapshot(snapshot, teacher) {
  if (!snapshot) return;
  completed = new Set(snapshot.completed || []);
  villageDeliveries = new Set(snapshot.villageDeliveries || []);
  treasureClues = new Set(snapshot.treasureClues || []);
  rainbowRestored = new Set(snapshot.rainbowRestored || []);
  castleAnswers = new Set(snapshot.castleAnswers || []);
  stars = Number(snapshot.stars || 0);
  selectedTemplateSet = Number(snapshot.alphabetTemplate || 1);
  localStorage.setItem("abcAlphabetTemplate", String(selectedTemplateSet));
  const savedProgress = {
    abcCompleted: snapshot.completed,
    abcVillageDeliveries: snapshot.villageDeliveries,
    abcTreasureClues: snapshot.treasureClues,
    abcRainbowRestored: snapshot.rainbowRestored,
    abcCastleAnswers: snapshot.castleAnswers
  };
  Object.entries(savedProgress).forEach(([key, value]) =>
    localStorage.setItem(key, JSON.stringify(value || []))
  );
  localStorage.setItem("abcStars", String(stars));
  if (snapshot.badgeForest) localStorage.setItem("abcBadgeForest", snapshot.badgeForest);
  else localStorage.removeItem("abcBadgeForest");
  if (snapshot.forestChallenge) localStorage.setItem("abcForestChallenge", snapshot.forestChallenge);
  else localStorage.removeItem("abcForestChallenge");
  selectedTeacher = teacher || null;
  if (selectedTeacher) localStorage.setItem("abcTeacher", JSON.stringify(selectedTeacher));
  else localStorage.removeItem("abcTeacher");
  updateTeacherDisplay();
  updateTemplateOptions();
  updateProgress();
  renderLetters();
}

function isCloudPermissionError(error) {
  const message = String(error?.message || error?.details || "").toLowerCase();
  return message.includes("permission denied") ||
    message.includes("row-level security") ||
    message.includes("rls") ||
    message.includes("child_profiles");
}

async function saveCloudProgress() {
  if (!cloudClient || !cloudUser || cloudSyncUnavailable) return;
  const childName = document.querySelector("#childName").value.trim() || "My learner";
  const record = {
    parent_id: cloudUser.id,
    child_name: childName,
    teacher: selectedTeacher,
    progress: cloudSnapshot(),
    parent_settings: {}
  };
  if (cloudProfileId) record.id = cloudProfileId;
  const { data, error } = await cloudClient
    .from("child_profiles")
    .upsert(record, { onConflict: "parent_id" })
    .select("id")
    .single();
  if (error) {
    if (isCloudPermissionError(error)) {
      cloudSyncUnavailable = true;
      setCloudStatus("Cloud sync is unavailable. Your progress is still saved on this device.", false);
    } else {
      setCloudStatus(`Could not save progress: ${error.message}`, true);
    }
    return;
  }
  cloudProfileId = data.id;
  setCloudStatus("Progress saved to Supabase.");
}

function scheduleCloudSave() {
  if (!cloudUser) return;
  clearTimeout(cloudSaveTimer);
  cloudSaveTimer = setTimeout(() => {
    saveCloudProgress().catch((error) => setCloudStatus(`Could not save progress: ${error.message}`, true));
  }, 250);
}

async function loadCloudProgress() {
  if (!cloudClient || !cloudUser) return;
  const { data, error } = await cloudClient
    .from("child_profiles")
    .select("id, child_name, teacher, progress")
    .eq("parent_id", cloudUser.id)
    .order("updated_at", { ascending: false })
    .limit(1);
  if (error) {
    if (isCloudPermissionError(error)) {
      cloudSyncUnavailable = true;
      setCloudStatus("Cloud sync is unavailable. Your progress is still saved on this device.", false);
    } else {
      setCloudStatus(`Could not load progress: ${error.message}`, true);
    }
    return;
  }
  const profile = data[0];
  if (!profile) {
    await saveCloudProgress();
    return;
  }
  cloudProfileId = profile.id;
  document.querySelector("#childName").value = profile.child_name || "My learner";
  applyCloudSnapshot(profile.progress, profile.teacher);
  setCloudStatus("Cloud progress loaded.");
}

function updateCloudAccountControls() {
  const signedIn = Boolean(cloudUser);
  const challengeSelectors = [
    "#parentModal > .parent-intro",
    "#parentQuestion",
    "label[for='parentAnswer']",
    "#parentAnswer",
    "#parentFeedback",
    "#parentUnlock"
  ];
  document.querySelector("#parentSignIn").hidden = signedIn;
  document.querySelector("#parentSignUp").hidden = signedIn;
  document.querySelector("#parentSignOut").hidden = !signedIn;
  challengeSelectors.forEach((selector) => {
    document.querySelector(selector).hidden = signedIn;
  });
  ["parentEmail", "parentPassword"].forEach((id) => {
    const input = document.querySelector(`#${id}`);
    const label = document.querySelector(`label[for="${id}"]`);
    input.hidden = signedIn;
    if (label) label.hidden = signedIn;
  });
  if (signedIn) setCloudStatus(`Signed in as ${cloudUser.email}`);
}

async function signInParent() {
  if (!cloudClient) {
    setCloudStatus("Supabase is not configured.", true);
    return;
  }
  const email = document.querySelector("#parentEmail").value.trim();
  const password = document.querySelector("#parentPassword").value;
  const { data, error } = await cloudClient.auth.signInWithPassword({ email, password });
  if (error) {
    setCloudStatus(error.message, true);
    return;
  }
  cloudUser = data.user;
  cloudProfileId = null;
  cloudSyncUnavailable = false;
  const templateBeforeCloudLoad = selectedTemplateSet;
  updateCloudAccountControls();
  await loadCloudProgress();
  restorePendingTemplate(templateBeforeCloudLoad);
}

async function signUpParent() {
  if (!cloudClient) {
    setCloudStatus("Supabase is not configured.", true);
    return;
  }
  const email = document.querySelector("#parentEmail").value.trim();
  const password = document.querySelector("#parentPassword").value;
  const { data, error } = await cloudClient.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: window.location.origin }
  });
  if (error) {
    setCloudStatus(error.message, true);
    return;
  }
  if (!data.session) {
    setCloudStatus("Account created. Check your email to confirm it, then sign in.");
    return;
  }
  cloudUser = data.user;
  cloudSyncUnavailable = false;
  const templateBeforeCloudLoad = selectedTemplateSet;
  updateCloudAccountControls();
  await loadCloudProgress();
  restorePendingTemplate(templateBeforeCloudLoad);
  finishFirstLaunchSetup();
}

async function signOutParent() {
  if (cloudClient) await cloudClient.auth.signOut();
  cloudUser = null;
  cloudProfileId = null;
  cloudSyncUnavailable = false;
  updateCloudAccountControls();
  setCloudStatus("Signed out. This device will continue using local progress.");
}

async function initializeCloudSession() {
  if (!cloudClient) return;
  const { data, error } = await cloudClient.auth.getSession();
  if (error) {
    setCloudStatus(`Supabase connection failed: ${error.message}`, true);
    return;
  }
  cloudUser = data.session?.user || null;
  updateCloudAccountControls();
  if (cloudUser) await loadCloudProgress();
}

function playTone(frequency = 440, duration = 0.12) {
  if (!soundEnabled) return;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) {
    showToast("Sound is unavailable in this browser");
    return;
  }
  if (!musicContext) musicContext = new AudioContext();
  const context = musicContext;
  const play = () => {
    if (!soundEnabled) return;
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
  };
  if (context.state === "suspended") {
    context.resume().then(play).catch(() => showToast("Sound could not start. Try the sound button again."));
  } else {
    play();
  }
}

function speakCurrent() {
  if (!soundEnabled) {
    showToast("Sound is off");
    return;
  }
  const item = (forestLessonOpen ? forestLessons : letters).find(([letter]) => letter === activeLetter);
  if (!item) return;
   const [letter, defaultWord, defaultIcon, sound] = item;
   const [, word] = templateLesson(letter, defaultWord, defaultIcon);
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

function showTapCelebration(button, withSound = true) {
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
  if (withSound) playTone(520 + Math.random() * 180, 0.1);
}

function playAnswerSound(correct) {
  if (!soundEnabled) return;
  if (correct) {
    playTone(660, 0.1);
    setTimeout(() => playTone(880, 0.14), 100);
    return;
  }
  playTone(230, 0.12);
  setTimeout(() => playTone(170, 0.16), 110);
}

function showWrongAnswer(feedback, message, character) {
  feedback.textContent = message;
  feedback.classList.remove("answer-feedback-wrong");
  void feedback.offsetWidth;
  feedback.classList.add("answer-feedback-wrong");
  playAnswerSound(false);
  speakNarration(message, character);
  setTimeout(() => feedback.classList.remove("answer-feedback-wrong"), 900);
}

function showCorrectAnswer(feedback, message) {
  feedback.textContent = message;
  feedback.classList.remove("answer-feedback-correct");
  void feedback.offsetWidth;
  feedback.classList.add("answer-feedback-correct");
  setTimeout(() => feedback.classList.remove("answer-feedback-correct"), 850);
}

function celebrateCorrectAnswer(button) {
  button.classList.remove("correct-answer-celebration");
  void button.offsetWidth;
  button.classList.add("correct-answer-celebration");
  showTapCelebration(button, false);
  playAnswerSound(true);
  setTimeout(() => button.classList.remove("correct-answer-celebration"), 700);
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
  scheduleCloudSave();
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
if (localStorage.getItem("abcParentGuideSeen") !== "true") {
  setTimeout(openParentGuide, 250);
} else if (!selectedTeacher) {
  pendingFirstLaunch = true;
  setTimeout(() => {
    openParentArea().catch((error) => setCloudStatus(`Could not open parent unlock: ${error.message}`, true));
  }, 250);
}
document.querySelector("#parentGuideContinue").addEventListener("click", () => {
  localStorage.setItem("abcParentGuideSeen", "true");
  document.querySelector("#parentGuideModal").hidden = true;
  pendingFirstLaunch = true;
  openParentArea().catch((error) => setCloudStatus(`Could not open parent unlock: ${error.message}`, true));
});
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
document.querySelector("#adventureIntroSkip").addEventListener("click", () => {
  const action = [
    openForestStory,
    openVillageStory,
    openTreasureStory,
    openRainbowStory,
    openCastleStory
  ][activeChapter];
  if (action) finishAdventureIntro(adventureIntroVersion, action);
});
document.querySelector("#resetButton").addEventListener("click", () => {
  openParentArea().catch((error) => setCloudStatus(`Could not open parent area: ${error.message}`, true));
});
document.querySelector("#parentButton").addEventListener("click", () => {
  openParentArea().catch((error) => setCloudStatus(`Could not open parent area: ${error.message}`, true));
});
document.querySelector("#closeParent").addEventListener("click", () => {
  document.querySelector("#parentModal").hidden = true;
});
document.querySelector("#parentUnlock").addEventListener("click", unlockParentArea);
document.querySelectorAll("[data-template-set]").forEach((option) => {
  option.addEventListener("click", () => {
    selectedTemplateSet = Number(option.dataset.templateSet);
    localStorage.setItem("abcAlphabetTemplate", String(selectedTemplateSet));
    updateTemplateOptions();
    const status = document.querySelector("#parentTemplateStatus");
    status.textContent = `Template ${selectedTemplateSet} saved. It is ready for the next activity.`;
    showToast(`Template ${selectedTemplateSet} saved successfully`);
    if (pendingFirstLaunch) pendingTemplateSelection = false;
    if (pendingFirstLaunch && !cloudUser) {
      status.textContent = "Template saved. Sign in below to continue.";
      return;
    }
    saveCloudProgress().catch((error) =>
      setCloudStatus(`Template saved on this device, but cloud save failed: ${error.message}`, true)
    );
    setTimeout(() => {
      document.querySelector("#parentModal").hidden = true;
      if (pendingFirstLaunch) {
        pendingTemplateSelection = false;
        finishFirstLaunchSetup();
      }
    }, 700);
  });
});
document.querySelector("#parentAnswer").addEventListener("keydown", (event) => {
  if (event.key === "Enter") unlockParentArea();
});
document.querySelector("#parentSignIn").addEventListener("click", () => {
  signInParent().then(() => {
    document.querySelector("#parentTemplateStatus").textContent =
      "Signed in successfully. Choose a template for the learner.";
    finishFirstLaunchSetup();
  }).catch((error) => setCloudStatus(`Sign-in failed: ${error.message}`, true));
});
document.querySelector("#parentSignUp").addEventListener("click", () => {
  signUpParent().catch((error) => setCloudStatus(`Account creation failed: ${error.message}`, true));
});
document.querySelector("#parentSignOut").addEventListener("click", () => {
  signOutParent().catch((error) => setCloudStatus(`Sign-out failed: ${error.message}`, true));
});
document.querySelector("#parentReset").addEventListener("click", () => {
  if (completed.size === 0 && stars === 0) {
    showToast("Your progress is already fresh");
    return;
  }
  if (window.confirm("Reset all stars and completed letters?")) {
    resetProgress();
    document.querySelector("#parentModal").hidden = true;
  }
});
initializeCloudSession();
updateTemplateOptions();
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
  if (forestLessonOpen && replayChapter === 0) {
    replayProgress.add(activeLetter);
    showToast(`Great job! You found ${activeLetter}!`);
  } else if (!completed.has(activeLetter)) {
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
    const template = templateLesson(lesson[0], lesson[1], lesson[2]);
    const forestComplete = forestLessons.every(([letter]) => chapterProgress(0, completed).has(letter));
    const successStory = "Hooray! You found the missing letters! The forest is magical again! You are a Forest Explorer!";
    speakNarration(`Yes! ${template[0]} is for ${template[1]}!${forestComplete ? ` ${successStory}` : ""}`);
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
        showCorrectAnswer(
          document.querySelector("#forestFeedback"),
          `Yes! ${template[0]} is for ${template[1]}!`
        );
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
    const template = templateLesson(item[0], item[1], item[2]);
    speakNarration(`${template[0]} is for ${template[1]}. ${template[0]}, ${template[1]}!`);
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
  const feedback = document.querySelector("#forestFeedback");
  feedback.textContent = "";
  feedback.classList.remove("answer-feedback-correct", "answer-feedback-wrong");
  const options = document.querySelector("#forestGameOptions");
  options.hidden = false;
  forestChallengeCorrect = 0;
  forestChallengeRound();
}

function forestChallengeRound(narrate = true) {
  const answerItems = forestLessons.slice(0, 3)
    .map(([letter, word, icon]) => templateLesson(letter, word, icon));
  forestChallengeAnswer = answerItems[forestChallengeCorrect % answerItems.length];
  const choices = [forestChallengeAnswer, ...letters.filter((item) =>
    !answerItems.some(([letter]) => letter === item[0])
  ).sort(() => Math.random() - 0.5).slice(0, 2)
    .map(([letter, word, icon]) => templateLesson(letter, word, icon))]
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
        celebrateCorrectAnswer(button);
        const feedback = `Yes! ${item[0]} is for ${item[1]}!`;
        showCorrectAnswer(document.querySelector("#forestFeedback"), feedback);
        options.querySelectorAll("button").forEach((option) => { option.disabled = true; });
        if (forestChallengeCorrect === 3) {
          speakNarration(feedback);
          forestStage = 4;
          if (replayChapter === 0) replayForestChallengePassed = true;
          else localStorage.setItem("abcForestChallenge", "passed");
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
        showWrongAnswer(
          document.querySelector("#forestFeedback"),
          "Almost! Look again and choose another letter."
        );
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
  villageIndex = villageLessons.findIndex(({ letter }) => !chapterProgress(1, villageDeliveries).has(letter));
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
  const deliveries = chapterProgress(1, villageDeliveries);
  const item = letters.find(([letter]) => letter === lesson.letter);
  const [, word, icon] = templateLesson(lesson.letter, item[1], item[2]);
  const progress = document.querySelector("#villageProgress");
  progress.replaceChildren();
  villageLessons.forEach(({ letter }, index) => {
    const marker = document.createElement("span");
    marker.textContent = deliveries.has(letter) ? `${letter}✓` : letter;
    marker.classList.toggle("delivered", deliveries.has(letter));
    marker.classList.toggle("current", index === villageIndex && !deliveries.has(letter));
    marker.setAttribute("aria-label", `${letter}: ${deliveries.has(letter) ? "delivered" : "not delivered"}`);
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
    next.textContent = deliveries.size ? "Continue the deliveries" : "Help Fifi deliver";
    speakNarration(copy.textContent, "luna");
    return;
  }
  if (villagePhase === "delivered") {
    copy.textContent = `${lesson.friend} received the ${word} package. Thank you for helping Fifi!`;
    next.textContent = deliveries.size === villageLessons.length ? "Celebrate with the villagers!" : "Deliver the next package";
    speakNarration(copy.textContent, "luna");
    return;
  }

  copy.textContent = `Package ${villageIndex + 1} of 6 · Help Fifi with the letter ${lesson.letter}.`;
  next.hidden = true;
  const choices = shuffleChoices([0, 1, 2].map((offset) => villageLessons[(villageIndex + offset) % villageLessons.length]));
  if (villagePhase === "match") {
    prompt.textContent = `Which picture starts with ${lesson.letter}?`;
  } else if (villagePhase === "spell") {
    prompt.innerHTML = `<span class="prompt-picture" aria-hidden="true">${icon}</span> <span>Complete the word: _${word.slice(1).toUpperCase()}</span>`;
  } else {
    prompt.textContent = `${lesson.friend} is waiting for the ${word} package. Who should receive it?`;
  }
  choices.forEach((choice) => {
    const choiceItem = templateLesson(choice.letter, ...letters.find(([letter]) => letter === choice.letter).slice(1, 3));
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
        showWrongAnswer(feedback, "Almost! Try another one.", "luna");
        return;
      }
      button.classList.add("correct");
      options.querySelectorAll("button").forEach((option) => { option.disabled = true; });
      celebrateCorrectAnswer(button);
      if (villagePhase === "deliver") {
        deliveries.add(lesson.letter);
        if (replayChapter !== 1) {
          localStorage.setItem("abcVillageDeliveries", JSON.stringify([...villageDeliveries]));
          if (!completed.has(lesson.letter)) {
            completed.add(lesson.letter);
            stars += 1;
          }
          updateProgress();
        }
        villagePhase = "delivered";
        renderVillageStory();
      } else {
        showCorrectAnswer(
          feedback,
          villagePhase === "match" ? `Yes! ${lesson.letter} is for ${word}!` : `You spelled ${word}!`
        );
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
    villageIndex = villageLessons.findIndex(({ letter }) => !chapterProgress(1, villageDeliveries).has(letter));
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
  treasureIndex = treasureLessons.findIndex(([letter]) => !chapterProgress(2, treasureClues).has(letter));
  if (treasureIndex === -1) {
    showTreasureSuccess();
    return;
  }
  treasurePhase = "intro";
  document.querySelector("#treasureModal").hidden = false;
  renderTreasureStory();
}

function renderTreasureStory() {
  const treasureLesson = treasureLessons[treasureIndex];
  const [letter, word, icon] = templateLesson(treasureLesson[0], treasureLesson[1], treasureLesson[2]);
  const clues = chapterProgress(2, treasureClues);
  const progress = document.querySelector("#treasureProgress");
  progress.replaceChildren();
  treasureLessons.forEach(([clueLetter], index) => {
    const marker = document.createElement("span");
    const solved = clues.has(clueLetter);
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
    next.textContent = clues.size ? "Continue the treasure hunt" : "Explore Ruby's map";
    speakNarration(copy.textContent, "poppy");
    return;
  }
  if (treasurePhase === "solved") {
    copy.textContent = `You solved the ${letter} clue! ${letter} is for ${word}. The treasure chest is getting closer!`;
    next.textContent = treasureLessons.every(([clueLetter]) => clues.has(clueLetter))
      ? "Open the treasure chest!" : "Find the next clue";
    speakNarration(copy.textContent, "poppy");
    return;
  }

  copy.innerHTML = `Treasure clue ${treasureIndex + 1} of 6 · ${letter} is for ${word} <span class="treasure-copy-icon" aria-hidden="true">${icon}</span>`;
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
    prompt.innerHTML = `<span class="prompt-picture" aria-hidden="true">${icon}</span> <span>Complete the word: _${word.slice(1).toUpperCase()}</span>`;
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
        showWrongAnswer(feedback, "Almost! Look at the clue and try again.", "poppy");
        return;
      }
      button.classList.add("correct");
      options.querySelectorAll("button").forEach((option) => { option.disabled = true; });
      celebrateCorrectAnswer(button);
      if (treasurePhase === "word") {
        clues.add(letter);
        if (replayChapter !== 2) {
          localStorage.setItem("abcTreasureClues", JSON.stringify([...treasureClues]));
          if (!completed.has(letter)) {
            completed.add(letter);
            stars += 1;
          }
          updateProgress();
        }
        treasurePhase = "solved";
        renderTreasureStory();
      } else {
        showCorrectAnswer(
          feedback,
          treasurePhase === "lowercase"
            ? `Yes! ${letter} matches ${letter.toLowerCase()}!`
            : `Yes! You found ${letter}!`
        );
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
    treasureIndex = treasureLessons.findIndex(([letter]) => !chapterProgress(2, treasureClues).has(letter));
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

const rainbowLessons = letters.slice(18);
const rainbowColors = ["#f2676b", "#f89b42", "#f4ce42", "#76c96e", "#45bbbd", "#619de8", "#9574df", "#e68cc8"];
let rainbowIndex = 0;
let rainbowPhase = "intro";

function alphabetSequence(index) {
  return index === letters.length - 1
    ? [letters[index - 2][0], letters[index - 1][0], "_"]
    : [letters[index - 1][0], "_", letters[index + 1][0]];
}

function updateRainbowArt() {
  const art = document.querySelector("#rainbowArt");
  const restored = chapterProgress(3, rainbowRestored);
  art.replaceChildren();
  rainbowLessons.forEach(([letter], index) => {
    const radius = 145 - index * 15;
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", `M ${160 - radius} 155 A ${radius} ${radius} 0 0 1 ${160 + radius} 155`);
    path.style.setProperty("--arc-color", rainbowColors[index]);
    path.classList.toggle("restored", restored.has(letter));
    art.appendChild(path);
  });
  art.setAttribute("aria-label", `${rainbowLessons.filter(([letter]) => restored.has(letter)).length} of 8 rainbow colours restored`);
}

function openRainbowStory() {
  rainbowIndex = rainbowLessons.findIndex(([letter]) => !chapterProgress(3, rainbowRestored).has(letter));
  if (rainbowIndex === -1) {
    showRainbowSuccess();
    return;
  }
  rainbowPhase = "intro";
  document.querySelector("#rainbowModal").hidden = false;
  renderRainbowStory();
}

function renderRainbowStory() {
  const rainbowLesson = rainbowLessons[rainbowIndex];
  const [letter, word, icon] = templateLesson(rainbowLesson[0], rainbowLesson[1], rainbowLesson[2]);
  const restoredColors = chapterProgress(3, rainbowRestored);
  const progress = document.querySelector("#rainbowProgress");
  progress.replaceChildren();
  rainbowLessons.forEach(([clueLetter], index) => {
    const marker = document.createElement("span");
    const restored = restoredColors.has(clueLetter);
    marker.textContent = restored ? `${clueLetter}✓` : clueLetter;
    marker.style.setProperty("--arc-color", rainbowColors[index]);
    marker.classList.toggle("delivered", restored);
    marker.classList.toggle("current", index === rainbowIndex && !restored);
    marker.setAttribute("aria-label", `${clueLetter}: ${restored ? "colour restored" : "colour missing"}`);
    progress.appendChild(marker);
  });
  updateRainbowArt();

  const copy = document.querySelector("#rainbowCopy");
  const activity = document.querySelector("#rainbowActivity");
  const prompt = document.querySelector("#rainbowPrompt");
  const options = document.querySelector("#rainbowOptions");
  const feedback = document.querySelector("#rainbowFeedback");
  const next = document.querySelector("#rainbowNext");
  feedback.textContent = "";
  options.replaceChildren();
  activity.hidden = rainbowPhase === "intro" || rainbowPhase === "restored";
  next.hidden = false;
  if (rainbowPhase === "intro") {
    copy.textContent = "The rainbow has lost its colours because its magical letters disappeared! Help our friends find S to Z and make it shine again.";
    next.textContent = restoredColors.size ? "Continue restoring colours" : "Restore the rainbow";
    speakNarration(copy.textContent);
    return;
  }
  if (rainbowPhase === "restored") {
    copy.textContent = `You found ${letter} for ${word}! Another rainbow colour is shining!`;
    next.textContent = rainbowLessons.every(([item]) => restoredColors.has(item))
      ? "See the shining rainbow!" : "Find the next colour";
    speakNarration(copy.textContent);
    return;
  }

  copy.textContent = `Colour ${rainbowIndex + 1} of 8 · Find the letter ${letter}.`;
  next.hidden = true;
  let narration;
  if (rainbowPhase === "match") {
    prompt.textContent = `Which picture starts with ${letter}?`;
    narration = prompt.textContent;
  } else if (rainbowPhase === "spell") {
    prompt.innerHTML = `<span class="prompt-picture" aria-hidden="true">${icon}</span> <span>Complete the word: _${word.slice(1).toUpperCase()}</span>`;
    narration = `Which letter completes ${word}?`;
  } else {
    const sequence = alphabetSequence(18 + rainbowIndex);
    prompt.textContent = `Find the missing letter: ${sequence.join("  ")}`;
    narration = `Find the missing letter: ${sequence.map((item) => item === "_" ? "blank" : item).join(", ")}.`;
  }
  const choices = shuffleChoices([0, 1, 2].map((offset) => rainbowLessons[(rainbowIndex + offset) % rainbowLessons.length]));
  choices.forEach((choice) => {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-label", rainbowPhase === "match" ? choice[1] : choice[0]);
    if (rainbowPhase === "match") {
      const picture = document.createElement("span");
      picture.textContent = choice[2];
      button.append(picture, document.createTextNode(choice[1]));
    } else {
      button.classList.add("letter-choice");
      button.textContent = choice[0];
    }
    button.addEventListener("click", () => {
      if (choice[0] !== letter) {
        showWrongAnswer(feedback, "Almost! Try another one.");
        return;
      }
      button.classList.add("correct");
      options.querySelectorAll("button").forEach((option) => { option.disabled = true; });
      celebrateCorrectAnswer(button);
      if (rainbowPhase === "sequence") {
        restoredColors.add(letter);
        if (replayChapter !== 3) {
          localStorage.setItem("abcRainbowRestored", JSON.stringify([...rainbowRestored]));
          if (!completed.has(letter)) {
            completed.add(letter);
            stars += 1;
          }
          updateProgress();
        }
        rainbowPhase = "restored";
        renderRainbowStory();
      } else {
        showCorrectAnswer(
          feedback,
          rainbowPhase === "match" ? `Yes! ${letter} is for ${word}!` : `You spelled ${word}!`
        );
        next.textContent = rainbowPhase === "match" ? "Spell the word" : "Find the missing letter";
        next.hidden = false;
        speakNarration(feedback.textContent);
      }
    });
    options.appendChild(button);
  });
  speakNarration(narration);
}

function showRainbowSuccess() {
  updateRainbowArt();
  const art = document.querySelector("#rainbowArt").cloneNode(true);
  art.removeAttribute("id");
  document.querySelector("#rainbowSuccessArt").replaceChildren(art);
  document.querySelector("#rainbowModal").hidden = true;
  document.querySelector("#rainbowSuccessModal").hidden = false;
  speakNarration("Hooray! You found the missing letters and brought all the colours back. The rainbow shines again!");
}

document.querySelector("#rainbowNext").addEventListener("click", () => {
  if (rainbowPhase === "intro") rainbowPhase = "match";
  else if (rainbowPhase === "match") rainbowPhase = "spell";
  else if (rainbowPhase === "spell") rainbowPhase = "sequence";
  else if (rainbowPhase === "restored") {
    rainbowIndex = rainbowLessons.findIndex(([letter]) => !chapterProgress(3, rainbowRestored).has(letter));
    if (rainbowIndex === -1) {
      showRainbowSuccess();
      return;
    }
    rainbowPhase = "match";
  }
  renderRainbowStory();
});
document.querySelector("#closeRainbow").addEventListener("click", openHome);
document.querySelector("#closeRainbowSuccess").addEventListener("click", openHome);
document.querySelector("#rainbowSuccessContinue").addEventListener("click", () => {
  document.querySelector("#rainbowSuccessModal").hidden = true;
  openChapter(4);
});

const castleGuides = [
  { id: "leo", image: "benny.png", name: "Benny the lion" },
  { id: "luna", image: "fifi.png", name: "Fifi the owl" },
  { id: "poppy", image: "ruby.png", name: "Ruby the bunny" }
];
let castleIndex = 0;
let castlePhase = "intro";

function openCastleStory() {
  castleIndex = letters.findIndex(([letter]) => !chapterProgress(4, castleAnswers).has(letter));
  if (castleIndex === -1) {
    showCertificate();
    return;
  }
  castlePhase = "intro";
  document.querySelector("#castleModal").hidden = false;
  renderCastleStory();
}

function renderCastleStory() {
  const [letter, defaultWord, defaultIcon] = letters[castleIndex];
  const [, word] = templateLesson(letter, defaultWord, defaultIcon);
  const answers = chapterProgress(4, castleAnswers);
  const guide = castleGuides[castleIndex % castleGuides.length];
  const portrait = document.querySelector("#castleGuide");
  portrait.src = `assets/images/${guide.image}`;
  portrait.alt = guide.name;
  const copy = document.querySelector("#castleCopy");
  const activity = document.querySelector("#castleActivity");
  const prompt = document.querySelector("#castlePrompt");
  const options = document.querySelector("#castleOptions");
  const feedback = document.querySelector("#castleFeedback");
  const next = document.querySelector("#castleNext");
  document.querySelector("#castleProgress").textContent = `${letters.filter(([item]) => answers.has(item)).length} of 26 letters answered`;
  feedback.textContent = "";
  options.replaceChildren();
  activity.hidden = castlePhase !== "question";
  next.hidden = false;
  if (castlePhase === "intro") {
    copy.textContent = "Benny, Fifi and Ruby are waiting at Alphabet Castle! Help them solve a challenge for every letter from A to Z to become an Alphabet Champion.";
    next.textContent = answers.size ? "Continue the challenge" : "Begin the challenge";
    speakNarration(copy.textContent, guide.id);
    return;
  }
  if (castlePhase === "solved") {
    copy.textContent = `Wonderful! ${letter} is for ${word}!`;
    next.textContent = letters.every(([item]) => answers.has(item)) ? "Receive your certificate!" : "Next letter";
    speakNarration(copy.textContent, guide.id);
    return;
  }

  copy.textContent = `Alphabet challenge · Letter ${castleIndex + 1} of 26`;
  next.hidden = true;
  const type = castleIndex % 3;
  let narration;
  if (type === 0) {
    prompt.textContent = `Which picture starts with ${letter}?`;
    narration = prompt.textContent;
  } else if (type === 1) {
    prompt.textContent = `Which lowercase letter matches ${letter}?`;
    narration = prompt.textContent;
  } else {
    const sequence = alphabetSequence(castleIndex);
    prompt.textContent = `Find the missing letter: ${sequence.join("  ")}`;
    narration = `Find the missing letter: ${sequence.map((item) => item === "_" ? "blank" : item).join(", ")}.`;
  }
  const choices = shuffleChoices([0, 1, 2].map((offset) => letters[(castleIndex + offset) % letters.length]));
  choices.forEach((choice) => {
    const button = document.createElement("button");
    button.type = "button";
    if (type === 0) {
      const picture = document.createElement("span");
      picture.textContent = choice[2];
      button.append(picture, document.createTextNode(choice[1]));
      button.setAttribute("aria-label", choice[1]);
    } else {
      const displayed = type === 1 ? choice[0].toLowerCase() : choice[0];
      button.classList.add("letter-choice");
      button.textContent = displayed;
      button.setAttribute("aria-label", type === 1 ? `lowercase ${displayed}` : displayed);
    }
    button.addEventListener("click", () => {
      if (choice[0] !== letter) {
        showWrongAnswer(feedback, "Nice try! Choose another answer.", guide.id);
        return;
      }
      answers.add(letter);
      if (replayChapter !== 4) {
        localStorage.setItem("abcCastleAnswers", JSON.stringify([...castleAnswers]));
        updateHomeProgress();
      }
      celebrateCorrectAnswer(button);
      castlePhase = "solved";
      renderCastleStory();
    });
    options.appendChild(button);
  });
  speakNarration(narration, guide.id);
}

function showCertificate() {
  document.querySelector("#castleModal").hidden = true;
  document.querySelector("#castleCertificate").hidden = false;
  updateHomeProgress();
  speakNarration("Hooray! You completed the whole alphabet! You're an Alphabet Champion! Want to explore the island again?");
}

document.querySelector("#castleNext").addEventListener("click", () => {
  if (castlePhase === "intro") castlePhase = "question";
  else if (castlePhase === "solved") {
    castleIndex = letters.findIndex(([letter]) => !chapterProgress(4, castleAnswers).has(letter));
    if (castleIndex === -1) {
      showCertificate();
      return;
    }
    castlePhase = "question";
  }
  renderCastleStory();
});
document.querySelector("#closeCastle").addEventListener("click", openHome);
document.querySelector("#closeCertificate").addEventListener("click", openHome);
document.querySelector("#certificateHome").addEventListener("click", openHome);
document.querySelectorAll("[data-replay-chapter]").forEach((button) => {
  button.addEventListener("click", () => {
    const index = Number(button.dataset.replayChapter);
    openHome();
    replayChapter = index;
    replayProgress = new Set();
    replayForestChallengePassed = false;
    openChapter(index, true);
  });
});
document.querySelector("#startNewAdventure").addEventListener("click", () => {
  if (window.confirm("Start a new adventure? This will erase your saved letters, stars, certificate, and chapter progress.")) {
    resetProgress();
  }
});
document.querySelector("#printCertificate").addEventListener("click", () => {
  document.body.classList.add("printing-certificate");
  try {
    window.print();
  } finally {
    document.body.classList.remove("printing-certificate");
  }
});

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
