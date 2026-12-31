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

// Mandatory setup: parent unlock and sign-in, then template, then character.
function setGameLocked(locked) {
  const setupScreens = ["parentGuideModal", "parentModal", "parentNameModal", "teacherStudentModal", "templateModal", "teacherModal", "toast"];
  [...document.body.children].forEach((element) => {
    if (!setupScreens.includes(element.id)) element.inert = locked;
  });
  document.querySelector("#parentModal").classList.toggle("setup", locked);
  document.querySelector("#parentNameModal").classList.toggle("setup", locked);
}

function beginSetup() {
  pendingFirstLaunch = true;
  parentNameConfirmedForSetup = false;
  localStorage.setItem("abcSetupPending", "true");
  setGameLocked(true);
  document.querySelector("#templateModal").hidden = true;
  document.querySelector("#teacherModal").hidden = true;
  updateCloudAccountControls();
}

function openSetupUnlock() {
  openParentArea().catch((error) => setCloudStatus(`Could not open parent unlock: ${error.message}`, true));
}

function openSetupTemplate() {
  if (!pendingFirstLaunch || !cloudUser) return;
  if (accountMode === "teacher") {
    if (!teacherClassId || !activeStudentId) {
      document.querySelector("#parentModal").hidden = false;
      document.querySelector("#parentControls").hidden = false;
      updateCloudAccountControls();
      setCloudStatus("Create a class, add a student, then choose that student to continue.");
      return;
    }
    if (teacherClassTemplate && teacherClassCharacter) {
      selectedTemplateSet = teacherClassTemplate;
      selectedTeacher = teacherClassCharacter;
      updateTeacherDisplay();
      finishSetup();
      showMapReady(`${selectedTeacher.name} is ready! Tap Let's play.`);
      return;
    }
    if (teacherClassTemplate) {
      document.querySelector("#parentModal").hidden = true;
      openTeacherSelection();
      return;
    }
  } else if (selectedTeacher) {
    if (!parentNameConfirmedForSetup) {
      document.querySelector("#parentModal").hidden = true;
      document.querySelector("#parentNameModal").hidden = false;
      document.querySelector("#parentNameIntro").textContent =
        "Check the child's name for their award, then continue.";
      document.querySelector("#parentSaveName").textContent = "Save name & continue";
      return;
    }
    document.querySelector("#parentModal").hidden = true;
    finishSetup();
    showMapReady("Welcome back! Tap Let's play.");
    return;
  }
  if (accountMode === "parent" && !parentNameConfirmedForSetup) {
    document.querySelector("#parentModal").hidden = true;
    document.querySelector("#parentNameModal").hidden = false;
    document.querySelector("#parentNameIntro").textContent =
      "Add the child's name for their award before choosing a word set.";
    document.querySelector("#parentSaveName").textContent = "Save name & continue";
    return;
  }
  document.querySelector("#parentModal").hidden = true;
  document.querySelector("#templateModal").hidden = false;
}

function showMapReady(message) {
  openHome();
  stopNarration();
  showToast(message);
  speakNarration(message);
}

function finishSetup() {
  pendingFirstLaunch = false;
  localStorage.removeItem("abcSetupPending");
  setGameLocked(false);
  updateCloudAccountControls();
}

const homeView = document.querySelector("#homeView");
const lettersPanel = document.querySelector("#lettersPanel");
const letterGrid = document.querySelector("#letterGrid");
const learningCard = document.querySelector("#learningCard");
const learningLetter = document.querySelector("#learningLetter");
const learningWord = document.querySelector("#learningWord");
const learningSound = document.querySelector("#learningSound");
const wordPicture = document.querySelector("#wordPicture");
const learningFeedback = document.querySelector("#learningFeedback");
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
let parentNameConfirmedForSetup = false;
let adventureIntroTimer = null;
let adventureIntroVersion = 0;
let parentChallengeAnswer = null;
let cloudUser = null;
let cloudProfileId = null;
let cloudSaveTimer = null;
let cloudSyncUnavailable = false;
let accountModeChoiceKnown = localStorage.getItem("abcAccountMode") !== null;
let accountMode = localStorage.getItem("abcAccountMode") === "teacher" ? "teacher" : "parent";
let teacherClassId = null;
let teacherClassName = "";
let teacherClassTemplate = null;
let teacherClassCharacter = null;
let teacherStudents = [];
let activeStudentId = localStorage.getItem("abcActiveStudent") || null;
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
let forestQuestRevealedLetter = null;
let forestChallengeAnswer = null;
let forestChallengeCorrect = 0;
let narrationVersion = 0;
const characterVoices = {
  leo: { pitch: 1.06, rate: 0.8, preferred: /guy|david|daniel|\bmale\b/i },
  luna: { pitch: 1.12, rate: 0.8, preferred: /aria|jenny|zira|samantha|\bfemale\b/i },
  poppy: { pitch: 1.18, rate: 0.8, preferred: /jenny|aria|zira|samantha|\bfemale\b/i }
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

// Continues at the first unfinished chapter or paused "play again" round.
function openAdventure() {
  const replays = readReplays();
  const unfinished = chapterNames.findIndex((_, index) => !isChapterComplete(index) || replays[index]);
  const chapter = unfinished === -1 ? chapterNames.length - 1 : unfinished;
  requireTeacher(() => {
    if (chapter === 0) showTutorial("letters", () => openChapter(0));
    else openChapter(chapter);
  });
}

function requireTeacher(action) {
  if (accountMode === "teacher" && cloudUser && !activeStudentId) {
    if (!pendingFirstLaunch) beginSetup();
    document.querySelector("#parentModal").hidden = false;
    document.querySelector("#parentControls").hidden = false;
    document.querySelector("#parentUnlock").hidden = true;
    updateCloudAccountControls();
    setCloudStatus("Choose a student before starting the adventure.");
    return;
  }
  if (selectedTeacher && !pendingFirstLaunch) {
    action();
    return;
  }
  if (!pendingFirstLaunch) {
    beginSetup();
    openSetupUnlock();
  }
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
  "has a special mission for you!",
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
  const introCopy = index === 0
    ? `${guideNames[teacherId]} ${adventureIntroCopy[index]}`
    : adventureIntroCopy[index];

  clearTimeout(adventureIntroTimer);
  document.querySelector("#adventureIntroKicker").textContent = `Chapter ${index + 1} · Intro`;
  document.querySelector("#adventureIntroTitle").textContent = chapterNames[index];
  document.querySelector("#adventureIntroCopy").textContent = introCopy;
  document.querySelector("#adventureIntroCaption").textContent =
    `${guideNames[teacherId]} is taking you to ${chapterNames[index]}!`;
  guide.src = `assets/images/${guideFiles[teacherId]}`;
  guide.alt = `${guideNames[teacherId]} introducing ${chapterNames[index]}`;
  stopNarration();
  const message = `${chapterNames[index]}! ${introCopy}`;
  const canSpeak = soundEnabled && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
  const progress = document.querySelector(".adventure-intro-progress span");
  progress.style.animationDuration = canSpeak ? `${message.length * 90}ms` : "";
  modal.hidden = false;
  const finishAfter = (delay) => {
    clearTimeout(adventureIntroTimer);
    adventureIntroTimer = setTimeout(() => finishAdventureIntro(version, action), delay);
  };
  // With voice on, wait for the narrator to finish; the long delay only covers a voice that never ends.
  finishAfter(canSpeak ? 15000 : 5200);
  speakNarration(message, teacherId, () => {
    if (version === adventureIntroVersion) finishAfter(800);
  });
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
  document.querySelector("#forestQuestModal").hidden = true;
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

// Unfinished "play again" rounds, by chapter. Their tick stays off until finished, and they can be resumed.
function readReplays() {
  return JSON.parse(localStorage.getItem("abcReplays") || "{}");
}

function saveReplay() {
  if (replayChapter === null) return;
  const replays = readReplays();
  const [start, end] = chapterRanges[replayChapter] || ["A", "Z"];
  const first = letters.findIndex(([letter]) => letter === start);
  const last = letters.findIndex(([letter]) => letter === end);
  const finished = letters.slice(first, last + 1).every(([letter]) => replayProgress.has(letter)) &&
    (replayChapter !== 0 || replayForestChallengePassed === "complete");
  if (finished) delete replays[replayChapter];
  else replays[replayChapter] = { letters: [...replayProgress], challenge: replayForestChallengePassed };
  localStorage.setItem("abcReplays", JSON.stringify(replays));
  updateHomeProgress();
  scheduleCloudSave();
}

function openChapter(index, replay = false) {
  if (!replay) {
    replayChapter = null;
    const paused = readReplays()[index];
    if (paused && isChapterComplete(index)) {
      replayChapter = index;
      replayProgress = new Set(paused.letters);
      replayForestChallengePassed = paused.challenge;
    }
  }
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

// The stored value is "passed" after the A-C challenge and "complete" after the D-F challenge.
function forestFinalChallengePending() {
  if (replayChapter === 0) return replayForestChallengePassed !== "complete";
  return localStorage.getItem("abcForestChallenge") !== "complete" &&
    localStorage.getItem("abcBadgeForest") !== "earned";
}

function openForestStory() {
  updateForestGuidePortrait();
  const firstMissing = getForestLessons().findIndex(([letter]) => !chapterProgress(0, completed).has(letter));
  if (firstMissing === -1 && !forestFinalChallengePending()) {
    completeForestStory();
    return;
  }
  const challengePassed = replayChapter === 0 ? replayForestChallengePassed : localStorage.getItem("abcForestChallenge");
  if (firstMissing === -1) {
    forestStage = 7;
  } else if (firstMissing <= 2) {
    forestStage = firstMissing;
  } else if (challengePassed) {
    forestStage = firstMissing + 1;
  } else {
    forestStage = 3;
  }
  document.querySelector("#forestStoryModal").hidden = false;
  document.querySelector("#forestQuestModal").hidden = true;
  document.querySelector("#forestFeedback").textContent = "";
  document.querySelector("#forestGameOptions").hidden = true;
  updateForestStory();
  speakNarration(forestStoryNarration());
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

function forestStoryNarration() {
  return document.querySelector("#forestStoryCopy").textContent;
}

function updateForestStory() {
  const forestLessons = getForestLessons();
  const storyCopy = document.querySelector("#forestStoryCopy");
  const next = document.querySelector("#forestNext");
  const feedback = document.querySelector("#forestFeedback");
  const guideName = selectedTeacher?.name || "Benny";
  feedback.textContent = "";
  feedback.classList.remove("answer-feedback-correct", "answer-feedback-wrong");
  next.hidden = false;
  delete next.dataset.action;
  if (forestStage < 3) {
    const [letter, word, icon] = forestLessons[forestStage];
    storyCopy.textContent = `${letter} is for ${word}! ${icon} Help ${guideName} bring this magical letter home.`;
    updateForestQuest(letter, word);
    next.textContent = `Start letter ${letter} quest →`;
  } else if (forestStage === 3) {
    storyCopy.textContent = "A, B and C have been found! Tap the button below to start a 3-picture challenge. Choose the letter each picture begins with.";
    next.textContent = "Start 3-picture challenge";
  } else if (forestStage <= 6) {
    const [letter, word, icon] = forestLessons[forestLessonIndex(forestStage)];
    storyCopy.textContent = `${letter} is for ${word}! ${icon} Help ${guideName} return this final forest letter.`;
    updateForestQuest(letter, word);
    next.textContent = `Start letter ${letter} quest →`;
  } else {
    storyCopy.textContent = "D, E and F have been found! Tap the button below to start a 3-picture challenge. Choose the letter each picture begins with.";
    next.textContent = "Start 3-picture challenge";
  }
  if (completed.size === 0 && forestStage === 0) {
    storyCopy.textContent =
      `${guideName} discovers six magical letters have disappeared from the forest. Start with A, then follow the roots to F!`;
  }
  document.querySelector("#forestStoryModal").classList.toggle("forest-challenge-mode", isForestChallengeStage());
  updateForestPath();
}

function updateForestQuest(letter, word) {
  const action = document.querySelector("#forestQuestAction");
  const config = getForestQuestAction(letter);
  const alreadyRevealed = forestQuestRevealedLetter === forestQuestToken(letter);
  document.querySelector("#forestQuestTitle").textContent = `Find letter ${letter}!`;
  document.querySelector("#forestQuestInstruction").textContent = config.instruction;
  document.querySelector("#forestQuestObject").textContent = config.object;
  document.querySelector("#forestQuestActionLabel").textContent =
    alreadyRevealed ? "You found it!" : config.label;
  action.className = `forest-quest-action${alreadyRevealed ? ` is-${config.animation} forest-quest-action--found` : ""}`;
  action.disabled = alreadyRevealed;
  action.dataset.letter = letter;
  document.querySelector("#forestQuestLetter").textContent = letter;
  document.querySelector("#forestQuestWord").textContent = `${word}!`;
  document.querySelector("#forestQuestReveal").hidden = !alreadyRevealed;
  const next = document.querySelector("#forestQuestNext");
  next.hidden = !alreadyRevealed;
  next.textContent = alreadyRevealed ? `Learn letter ${letter} →` : `Find letter ${letter}`;
  const feedback = document.querySelector("#forestQuestFeedback");
  feedback.textContent = "";
  feedback.classList.remove("answer-feedback-correct", "answer-feedback-wrong");
}

function openForestQuest() {
  const lesson = getForestLessons()[forestLessonIndex(forestStage)];
  const [letter, word] = lesson;
  updateForestQuest(letter, word);
  document.querySelector("#forestStoryModal").hidden = true;
  document.querySelector("#forestQuestModal").hidden = false;
  speakNarration(document.querySelector("#forestQuestInstruction").textContent);
}

function isForestChallengeStage() {
  return forestStage === 3 || forestStage === 7;
}

const forestTemplateSets = {
  1: {
    lessons: [
      ["A", "Apple", "🍎", "/a/"],
      ["B", "Balloon", "🎈", "/b/"],
      ["C", "Cherry", "🍒", "/c/"],
      ["D", "Deer", "🦌", "/d/"],
      ["E", "Egg", "🥚", "/e/"],
      ["F", "Frog", "🐸", "/f/"]
    ],
    actions: {
      A: { instruction: "Shake the apple tree to find A!", label: "Shake the tree!", object: "🌳", animation: "shake" },
      B: { instruction: "Pop the balloon to find B!", label: "Pop the balloon!", object: "🎈", animation: "pop" },
      C: { instruction: "Pick a berry to find C!", label: "Pick a berry!", object: "🍒", animation: "pick" },
      D: { instruction: "Follow the footprints to find D!", label: "Follow the footprints!", object: "👣", animation: "follow" },
      E: { instruction: "Peek in the nest to find E!", label: "Peek in the nest!", object: "🪺", animation: "peek" },
      F: { instruction: "Tap the lily pad to find F!", label: "Tap the lily pad!", object: "🪷", animation: "tap" }
    }
  },
  2: {
    lessons: [
      ["A", "Acorn", "🌰", "/a/"],
      ["B", "Bird", "🐦", "/b/"],
      ["C", "Caterpillar", "🐛", "/c/"],
      ["D", "Duck", "🦆", "/d/"],
      ["E", "Eagle", "🦅", "/e/"],
      ["F", "Fern", "🌿", "/f/"]
    ],
    actions: {
      A: { instruction: "Shake the acorn tree to find A!", label: "Shake the tree!", object: "🌳", animation: "shake" },
      B: { instruction: "Follow the bird to find B!", label: "Follow the bird!", object: "🐦", animation: "follow" },
      C: { instruction: "Peek under a leaf to find C!", label: "Peek under the leaf!", object: "🍃", animation: "peek" },
      D: { instruction: "Tap the lily pad to find D!", label: "Tap the lily pad!", object: "🪷", animation: "tap" },
      E: { instruction: "Look in the nest to find E!", label: "Look in the nest!", object: "🪺", animation: "peek" },
      F: { instruction: "Touch the fern to find F!", label: "Touch the fern!", object: "🌿", animation: "tap" }
    }
  },
  3: {
    lessons: [
      ["A", "Ant", "🐜", "/a/"],
      ["B", "Butterfly", "🦋", "/b/"],
      ["C", "Clover", "☘️", "/c/"],
      ["D", "Daisy", "🌼", "/d/"],
      ["E", "Evergreen", "🌲", "/e/"],
      ["F", "Fox", "🦊", "/f/"]
    ],
    actions: {
      A: { instruction: "Follow the ants to find A!", label: "Follow the ants!", object: "🐜", animation: "follow" },
      B: { instruction: "Follow the butterfly to find B!", label: "Follow the butterfly!", object: "🦋", animation: "follow" },
      C: { instruction: "Pick a clover to find C!", label: "Pick the clover!", object: "☘️", animation: "pick" },
      D: { instruction: "Tap a daisy to find D!", label: "Tap the daisy!", object: "🌼", animation: "tap" },
      E: { instruction: "Shake the evergreen tree to find E!", label: "Shake the tree!", object: "🌲", animation: "shake" },
      F: { instruction: "Follow the fox tracks to find F!", label: "Follow the tracks!", object: "🐾", animation: "follow" }
    }
  }
};

function getForestLessons() {
  return forestTemplateSets[selectedTemplateSet]?.lessons || forestTemplateSets[1].lessons;
}

function getForestLesson(letter) {
  return getForestLessons().find(([item]) => item === letter);
}

function getForestQuestAction(letter) {
  const template = forestTemplateSets[selectedTemplateSet] || forestTemplateSets[1];
  return template.actions[letter];
}

function forestQuestToken(letter) {
  return `${selectedTemplateSet}:${letter}`;
}

function updateForestPath() {
  const forestLessons = getForestLessons();
  const forestProgress = chapterProgress(0, completed);
  document.querySelectorAll("[data-forest-letter]").forEach((node) => {
    const letter = node.dataset.forestLetter;
    const lesson = forestLessons.find(([item]) => item === letter);
    node.querySelector("small").textContent = lesson?.[1] || "";
    node.classList.toggle("found", forestProgress.has(node.dataset.forestLetter));
    node.classList.toggle("next", node.dataset.forestLetter === forestLessons[forestLessonIndex(Math.min(forestStage, 6))]?.[0]);
  });
  document.querySelectorAll("[data-root-letter]").forEach((node) => {
    const letter = node.dataset.rootLetter;
    const index = "ABCDEF".indexOf(letter);
    const lesson = forestLessons[index];
    node.querySelector("small").textContent = index === 0 ? "Start" : lesson?.[1] || "";
    const challengePassed = replayChapter === 0 ? Boolean(replayForestChallengePassed) : Boolean(localStorage.getItem("abcForestChallenge"));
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
    speakNarration(forestStoryNarration());
  });
});

document.querySelector("#forestQuestAction").addEventListener("click", (event) => {
  const action = event.currentTarget;
  const letter = action.dataset.letter;
  if (!letter || action.disabled) return;
  const [, word] = getForestLesson(letter);
  const config = getForestQuestAction(letter);
  forestQuestRevealedLetter = forestQuestToken(letter);
  action.disabled = true;
  action.classList.add(`is-${config.animation}`, "forest-quest-action--found");
  document.querySelector("#forestQuestActionLabel").textContent = "You found it!";
  document.querySelector("#forestQuestLetter").textContent = letter;
  document.querySelector("#forestQuestWord").textContent = `${word}!`;
  document.querySelector("#forestQuestReveal").hidden = false;
  const next = document.querySelector("#forestQuestNext");
  next.textContent = `Learn letter ${letter} →`;
  next.hidden = false;
  const message = `You found the letter ${letter}! ${word} starts with ${letter}.`;
  showCorrectAnswer(document.querySelector("#forestQuestFeedback"), message);
  playTone(660, 0.12);
  setTimeout(() => playTone(820, 0.16), 130);
  speakNarration(message);
});

function openLetter(letter, word, icon, sound) {
  if (forestLessonOpen) {
    const lesson = getForestLesson(letter);
    if (lesson) [, word, icon] = lesson;
  } else {
    [, word, icon] = templateLesson(letter, word, icon);
  }
  activeLetter = letter;
  activeLesson = { letter, word, icon, sound };
  showLearningCard();
  playTone(440, 0.08);
  if (forestLessonOpen) {
    document.querySelector("#forestStoryModal").hidden = true;
    document.querySelector("#forestQuestModal").hidden = true;
  }
}

function showLearningCard() {
  const { letter, word, icon, sound } = activeLesson;
  learningLetter.textContent = letter;
  learningWord.textContent = word;
  learningSound.textContent = `${letter} says ${sound}`;
  wordPicture.textContent = icon;
  learningFeedback.textContent = "";
  learningFeedback.classList.remove("answer-feedback-correct", "answer-feedback-wrong");
  delete completeButton.dataset.action;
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
    const complete = isChapterComplete(chapterIndex) && !readReplays()[chapterIndex];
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
    const complete = isChapterComplete(chapterIndex) && !readReplays()[chapterIndex];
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
  if (index === 0) {
    const forestLettersComplete = getForestLessons().every(([letter]) => completed.has(letter));
    const forestChallengeComplete =
      localStorage.getItem("abcForestChallenge") === "complete" ||
      localStorage.getItem("abcBadgeForest") === "earned";
    return forestLettersComplete && forestChallengeComplete;
  }
  const [start, end] = chapterRanges[index];
  const first = letters.findIndex(([letter]) => letter === start);
  const last = letters.findIndex(([letter]) => letter === end);
  return letters.slice(first, last + 1).every(([letter]) => completed.has(letter));
}

function arePreviousChaptersComplete(chapterIndex) {
  const replays = readReplays();
  for (let index = 0; index < chapterIndex; index += 1) {
    if (!isChapterComplete(index) || replays[index]) return false;
  }
  return true;
}

function clearDeviceProgress() {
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
  localStorage.removeItem("abcReplays");
  localStorage.removeItem("abcAlphabetTemplate");
  selectedTemplateSet = 1;
  selectedTeacher = null;
  pendingTeacher = null;
  openHome();
  updateTeacherDisplay();
  updateTemplateOptions();
  updateForestPath();
  renderLetters();
}

function resetProgress() {
  clearDeviceProgress();
  if (accountMode === "teacher" && cloudUser) {
    selectedTemplateSet = teacherClassTemplate || 1;
    selectedTeacher = teacherClassCharacter || null;
    localStorage.setItem("abcAlphabetTemplate", String(selectedTemplateSet));
    if (selectedTeacher) localStorage.setItem("abcTeacher", JSON.stringify(selectedTeacher));
    const student = teacherStudents.find((item) => item.id === activeStudentId);
    if (student) {
      student.progress = emptyTeacherProgress();
      student.teacher = teacherClassCharacter;
    }
    updateTeacherDisplay();
    updateTemplateOptions();
  }
  showToast("All learning progress has been reset");
  playTone(390, 0.12);
  scheduleCloudSave();
  beginSetup();
  openSetupUnlock();
}

// The friend is chosen once, during setup.
function openTeacherSelection() {
  pendingTeacher = selectedTeacher;
  const modal = document.querySelector("#teacherModal");
  const confirm = document.querySelector("#teacherConfirm");
  document.querySelectorAll(".teacher-option").forEach((option) => {
    option.classList.toggle("selected", selectedTeacher?.id === option.dataset.teacher);
  });
  confirm.disabled = !pendingTeacher;
  confirm.textContent = teacherConfirmLabel();
  modal.hidden = false;
  speakNarration("Choose your friend. Then tap the button below.");
}

function teacherConfirmLabel() {
  return pendingTeacher ? `Choose ${pendingTeacher.name} ✓` : "Tap a friend first";
}

function openParentGuide() {
  document.querySelector("#parentGuideModal").hidden = false;
}

function updateTeacherDisplay() {
  document.querySelector("#teacherIcon").textContent = selectedTeacher?.icon || "＋";
  document.querySelector("#teacherName").textContent = selectedTeacher?.name || "Character";
  document.querySelector("#teacherButton").setAttribute("aria-label",
    selectedTeacher ? `${selectedTeacher.name} is your friend for this adventure (locked)` : "No friend chosen yet");
  updateMapGuideCharacter();
  updateDialogueTeacher();
}

function updateMapGuideCharacter() {
  const files = { leo: "benny.png", luna: "fifi.png", poppy: "ruby.png" };
  const names = { leo: "Benny", luna: "Fifi", poppy: "Ruby" };
  const id = selectedTeacher?.id || "leo";
  document.querySelector("#mapGuideImage").src = `assets/images/${files[id]}`;
  document.querySelector("#mapGuideName").textContent = names[id];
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
  if (cloudUser && accountMode === "teacher" && pendingFirstLaunch) {
    updateCloudAccountControls();
    document.querySelector("#parentControls").hidden = false;
    document.querySelector("#parentUnlock").hidden = true;
    document.querySelector("#parentAnswer").disabled = true;
    document.querySelector("#parentModal").hidden = false;
    setCloudStatus(activeStudentId
      ? "Choose the student to finish setting up their adventure."
      : "Choose a student before starting the adventure.");
    return;
  }
  if (cloudUser && !pendingFirstLaunch) {
    updateCloudAccountControls();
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
  document.querySelector("#homeTemplateLabel").textContent = `Template ${selectedTemplateSet}`;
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
    if (cloudUser) openSetupTemplate();
    else feedback.textContent = "Parent unlocked. Sign in or create an account to continue.";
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
    forestChallenge: localStorage.getItem("abcForestChallenge"),
    replays: readReplays()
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
  localStorage.setItem("abcReplays", JSON.stringify(snapshot.replays || {}));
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
  if (accountMode === "teacher") {
    if (!activeStudentId || !teacherClassId) return;
    const { error } = await cloudClient
      .from("teacher_students")
      .update({ progress: cloudSnapshot(), teacher: selectedTeacher })
      .eq("id", activeStudentId)
      .eq("class_id", teacherClassId);
    if (error) {
      setCloudStatus(`Could not save this student's progress: ${error.message}`, true);
      return;
    }
    return true;
  }
  const childName = document.querySelector("#childName").value.trim();
  const record = {
    parent_id: cloudUser.id,
    teacher: selectedTeacher,
    progress: cloudSnapshot(),
    parent_settings: {}
  };
  // Leaving the name out keeps the stored one (new rows get the database default).
  if (childName) record.child_name = childName;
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
  return true;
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
  if (accountMode === "teacher") {
    await loadTeacherClass();
    return;
  }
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
      // Never overwrite saved progress that could not be read.
      cloudSyncUnavailable = true;
      setCloudStatus(`Could not load progress: ${error.message}`, true);
      showToast("Could not load saved progress. Refresh to try again.");
    }
    return;
  }
  const profile = data[0];
  if (!profile) {
    await saveCloudProgress();
    return;
  }
  cloudProfileId = profile.id;
  const nameInput = document.querySelector("#childName");
  const storedName = profile.child_name === "My learner" ? "" : (profile.child_name || "").trim();
  if (storedName) nameInput.value = storedName;
  applyCloudSnapshot(profile.progress, profile.teacher);
  updateAccountDisplay();
  updateCertificateName();
  // A name typed before signing in fills in a profile that has none yet.
  if (!storedName && nameInput.value.trim()) await saveCloudProgress();
  else setCloudStatus(storedName ? "Cloud progress loaded." : "No child name saved yet. Type it and tap Save name.");
}

async function saveChildName() {
  const name = document.querySelector("#childName").value.trim();
  const feedback = document.querySelector("#parentNameFeedback");
  if (!name) {
    feedback.textContent = "Type the child's name first.";
    document.querySelector("#childName").focus();
    return false;
  }
  if (!cloudUser) {
    feedback.textContent = "Sign in first to save the name.";
    return false;
  }
  clearTimeout(cloudSaveTimer);
  if (!await saveCloudProgress()) {
    feedback.textContent = document.querySelector("#cloudStatus").textContent || "The name could not be saved. Try again.";
    return false;
  }
  updateAccountDisplay();
  updateCertificateName();
  feedback.textContent = `Saved! ${name} will appear on the award.`;
  return true;
}

function openParentNameForm() {
  if (accountMode !== "parent" || !cloudUser) return;
  document.querySelector("#parentModal").hidden = true;
  document.querySelector("#parentNameFeedback").textContent = "";
  document.querySelector("#parentNameIntro").textContent = pendingFirstLaunch
    ? "Add the child's name for their award before choosing a word set."
    : "Add the name that will appear on the child's award.";
  document.querySelector("#parentSaveName").textContent = pendingFirstLaunch
    ? "Save name & continue"
    : "Save name";
  document.querySelector("#parentNameModal").hidden = false;
  setTimeout(() => document.querySelector("#childName").focus(), 0);
}

function closeParentNameForm() {
  if (pendingFirstLaunch) return;
  document.querySelector("#parentNameModal").hidden = true;
  document.querySelector("#parentModal").hidden = false;
  document.querySelector("#parentControls").hidden = false;
}

async function saveParentNameAndContinue() {
  try {
    if (!await saveChildName()) return;
    document.querySelector("#parentNameModal").hidden = true;
    if (pendingFirstLaunch) {
      parentNameConfirmedForSetup = true;
      openSetupTemplate();
    } else {
      document.querySelector("#parentModal").hidden = false;
      document.querySelector("#parentControls").hidden = false;
      setCloudStatus("Child name saved.");
    }
  } catch (error) {
    document.querySelector("#parentNameFeedback").textContent = `Could not save the name: ${error.message}`;
  }
}

function updateAccountDisplay() {
  const signedIn = Boolean(cloudUser);
  const childName = document.querySelector("#childName").value.trim();
  const email = cloudUser?.email || "";
  const isTeacher = accountMode === "teacher";
  document.querySelector("#accountState").textContent = signedIn ? "Signed in" : "Not signed in";
  document.querySelector("#accountName").textContent = signedIn
    ? isTeacher ? childName || "Teacher" : childName || email.split("@")[0]
    : "Sign in";
  document.querySelector("#accountButton").classList.toggle("signed-in", signedIn);
  document.querySelector("#accountButton").setAttribute("aria-label", signedIn
    ? `${isTeacher ? "Teacher" : "Parent"} account signed in as ${email}`
    : "Not signed in. Open parent area");
  document.querySelector("#accountMenuEmail").textContent = email;
  document.querySelector("#parentSignedInEmail").textContent = email;
  if (!signedIn) toggleAccountMenu(false);
}

function toggleAccountMenu(open) {
  document.querySelector("#accountMenu").hidden = !open;
  document.querySelector("#accountButton").setAttribute("aria-expanded", String(open));
}

function setAccountMode(mode, explicit = true) {
  accountMode = mode === "teacher" ? "teacher" : "parent";
  if (explicit) accountModeChoiceKnown = true;
  localStorage.setItem("abcAccountMode", accountMode);
  document.querySelector("#parentTitle").textContent = accountMode === "teacher" ? "Teacher area" : "Parent area";
  document.querySelector("#parentRoleButton").setAttribute("aria-pressed", String(accountMode === "parent"));
  document.querySelector("#teacherRoleButton").setAttribute("aria-pressed", String(accountMode === "teacher"));
  document.querySelector("#parentModal > .parent-intro").textContent = accountMode === "teacher"
    ? "Solve this quick question to open your class controls."
    : "Solve this quick question to open parent controls.";
  document.querySelector("#parentUnlock").textContent = accountMode === "teacher"
    ? "Unlock teacher controls"
    : "Unlock parent controls";
  document.querySelector("#parentEmailLabel").textContent = accountMode === "teacher" ? "Teacher email" : "Parent email";
  document.querySelector("#parentSignInHint").textContent = accountMode === "teacher"
    ? "Sign in to manage your class and save each student's progress."
    : "Sign in to save this learner's progress across devices.";
  updateCloudAccountControls();
}

function renderTeacherStudents() {
  const select = document.querySelector("#teacherStudentSelect");
  select.replaceChildren();
  if (!teacherStudents.length) {
    const option = document.createElement("option");
    option.value = "";
    option.textContent = "Add a student first";
    select.appendChild(option);
  } else {
    teacherStudents.forEach((student) => {
      const option = document.createElement("option");
      option.value = student.id;
      option.textContent = student.student_name;
      option.selected = student.id === activeStudentId;
      select.appendChild(option);
    });
  }
  document.querySelector("#teacherOpenAddStudent").disabled = !teacherClassId;
  document.querySelector("#teacherStudentSelect").disabled = teacherStudents.length === 0;
  document.querySelector("#teacherOpenStudent").disabled = teacherStudents.length === 0;
  document.querySelector("#teacherRemoveStudent").disabled = teacherStudents.length === 0;
}

async function loadTeacherClass() {
  if (!cloudClient || !cloudUser) return;
  const { data: classes, error } = await cloudClient
    .from("teacher_classes")
    .select("id, class_name, alphabet_template, character")
    .eq("teacher_id", cloudUser.id)
    .limit(1);
  if (error) {
    cloudSyncUnavailable = true;
    setCloudStatus(`Could not load your class: ${error.message}`, true);
    return;
  }
  const classroom = classes[0];
  if (!classroom) {
    teacherClassId = null;
    teacherClassName = "";
    teacherClassTemplate = null;
    teacherClassCharacter = null;
    teacherStudents = [];
    activeStudentId = null;
    localStorage.removeItem("abcActiveStudent");
    document.querySelector("#teacherClassName").value = "";
    document.querySelector("#childName").value = "";
    clearDeviceProgress();
    renderTeacherStudents();
    setCloudStatus("Create your class, then add your students.");
    updateCloudAccountControls();
    return;
  }
  teacherClassId = classroom.id;
  teacherClassName = classroom.class_name;
  teacherClassTemplate = classroom.alphabet_template;
  teacherClassCharacter = classroom.character;
  document.querySelector("#teacherClassName").value = teacherClassName;
  const { data: students, error: studentsError } = await cloudClient
    .from("teacher_students")
    .select("id, student_name, teacher, progress")
    .eq("class_id", teacherClassId)
    .order("created_at", { ascending: true });
  if (studentsError) {
    cloudSyncUnavailable = true;
    setCloudStatus(`Could not load your student list: ${studentsError.message}`, true);
    return;
  }
  teacherStudents = students;
  if (!teacherStudents.some((student) => student.id === activeStudentId)) {
    activeStudentId = null;
    localStorage.removeItem("abcActiveStudent");
  }
  renderTeacherStudents();
  if (activeStudentId) {
    await activateTeacherStudent(activeStudentId, false);
  } else {
    document.querySelector("#childName").value = "";
    clearDeviceProgress();
    selectedTemplateSet = teacherClassTemplate || 1;
    selectedTeacher = teacherClassCharacter || null;
    localStorage.setItem("abcAlphabetTemplate", String(selectedTemplateSet));
    if (selectedTeacher) localStorage.setItem("abcTeacher", JSON.stringify(selectedTeacher));
    updateTeacherDisplay();
    updateTemplateOptions();
    updateAccountDisplay();
    updateCertificateName();
    renderLetters();
    setCloudStatus(teacherStudents.length
      ? "Choose a student before starting."
      : "Add your first student to this class.");
  }
  updateCloudAccountControls();
}

async function activateTeacherStudent(id, continueSetup = true) {
  const student = teacherStudents.find((item) => item.id === id);
  if (!student) return;
  if (activeStudentId && activeStudentId !== id) {
    clearTimeout(cloudSaveTimer);
    if (!await saveCloudProgress()) {
      setCloudStatus("Couldn't save the current student's progress, so they were not switched.", true);
      return;
    }
  }
  activeStudentId = student.id;
  localStorage.setItem("abcActiveStudent", student.id);
  document.querySelector("#childName").value = student.student_name;
  applyCloudSnapshot(student.progress, student.teacher || teacherClassCharacter);
  if (teacherClassTemplate) {
    selectedTemplateSet = teacherClassTemplate;
    localStorage.setItem("abcAlphabetTemplate", String(teacherClassTemplate));
  }
  if (teacherClassCharacter) {
    selectedTeacher = teacherClassCharacter;
    localStorage.setItem("abcTeacher", JSON.stringify(teacherClassCharacter));
  }
  updateTeacherDisplay();
  updateTemplateOptions();
  updateAccountDisplay();
  updateCertificateName();
  renderTeacherStudents();
  setCloudStatus(`${student.student_name} is selected. Their progress is ready.`);
  if (continueSetup && accountMode === "teacher" &&
      (!teacherClassTemplate || !teacherClassCharacter) && !pendingFirstLaunch) {
    beginSetup();
  }
  if (continueSetup && pendingFirstLaunch) openSetupTemplate();
}

async function saveTeacherClass() {
  if (!cloudUser) return setCloudStatus("Sign in as a teacher first.", true);
  const className = document.querySelector("#teacherClassName").value.trim();
  if (!className) return setCloudStatus("Type a class name first.", true);
  let result;
  if (teacherClassId) {
    result = await cloudClient.from("teacher_classes")
      .update({ class_name: className })
      .eq("id", teacherClassId)
      .select("id")
      .single();
  } else {
    result = await cloudClient.from("teacher_classes")
      .insert({
        teacher_id: cloudUser.id,
        class_name: className,
        alphabet_template: null,
        character: null
      })
      .select("id")
      .single();
  }
  if (result.error) {
    setCloudStatus(`Could not save the class: ${result.error.message}`, true);
    return;
  }
  teacherClassId = result.data.id;
  teacherClassName = className;
  renderTeacherStudents();
  setCloudStatus(`Class “${className}” is ready. Add student names below.`);
}

async function saveTeacherClassSettings() {
  if (!teacherClassId) throw new Error("Create the class before choosing a template or character.");
  const { error } = await cloudClient.from("teacher_classes")
    .update({
      alphabet_template: teacherClassTemplate,
      character: teacherClassCharacter
    })
    .eq("id", teacherClassId);
  if (error) throw error;
}

function emptyTeacherProgress() {
  return {
    completed: [],
    stars: 0,
    villageDeliveries: [],
    treasureClues: [],
    rainbowRestored: [],
    castleAnswers: [],
    alphabetTemplate: teacherClassTemplate || 1,
    badgeForest: null,
    forestChallenge: null,
    replays: {}
  };
}

async function addTeacherStudent() {
  if (!teacherClassId) {
    document.querySelector("#teacherStudentFeedback").textContent = "Save a class name before adding students.";
    return;
  }
  const nameInput = document.querySelector("#teacherStudentName");
  const studentName = nameInput.value.trim();
  if (!studentName) {
    document.querySelector("#teacherStudentFeedback").textContent = "Type the student's name first.";
    nameInput.focus();
    return;
  }
  document.querySelector("#teacherAddStudent").disabled = true;
  let result;
  try {
    result = await cloudClient.from("teacher_students")
      .insert({
        class_id: teacherClassId,
        student_name: studentName,
        teacher: teacherClassCharacter,
        progress: emptyTeacherProgress()
      })
      .select("id, student_name, teacher, progress")
      .single();
  } catch (error) {
    document.querySelector("#teacherStudentFeedback").textContent = `Could not add the student: ${error.message}`;
    document.querySelector("#teacherAddStudent").disabled = false;
    return;
  }
  document.querySelector("#teacherAddStudent").disabled = false;
  if (result.error) {
    document.querySelector("#teacherStudentFeedback").textContent = `Could not add the student: ${result.error.message}`;
    return;
  }
  nameInput.value = "";
  document.querySelector("#teacherStudentFeedback").textContent = "";
  teacherStudents.push(result.data);
  renderTeacherStudents();
  document.querySelector("#teacherStudentModal").hidden = true;
  document.querySelector("#parentModal").hidden = false;
  document.querySelector("#parentControls").hidden = false;
  setCloudStatus(`${studentName} was added. Add another student or choose who will play.`);
}

function openTeacherStudentForm() {
  document.querySelector("#teacherStudentName").value = "";
  document.querySelector("#teacherStudentFeedback").textContent = "";
  document.querySelector("#parentModal").hidden = true;
  document.querySelector("#teacherStudentModal").hidden = false;
  setTimeout(() => document.querySelector("#teacherStudentName").focus(), 0);
}

function closeTeacherStudentForm() {
  document.querySelector("#teacherStudentModal").hidden = true;
  if (cloudUser && accountMode === "teacher") {
    document.querySelector("#parentModal").hidden = false;
    document.querySelector("#parentControls").hidden = false;
  }
}

async function removeTeacherStudent() {
  const id = document.querySelector("#teacherStudentSelect").value;
  const student = teacherStudents.find((item) => item.id === id);
  if (!student || !window.confirm(`Remove ${student.student_name} and erase their saved progress?`)) return;
  const { error } = await cloudClient.from("teacher_students")
    .delete()
    .eq("id", student.id)
    .eq("class_id", teacherClassId);
  if (error) {
    setCloudStatus(`Could not remove the student: ${error.message}`, true);
    return;
  }
  teacherStudents = teacherStudents.filter((item) => item.id !== student.id);
  if (activeStudentId === student.id) {
    activeStudentId = null;
    localStorage.removeItem("abcActiveStudent");
    document.querySelector("#childName").value = "";
    clearDeviceProgress();
    selectedTemplateSet = teacherClassTemplate || 1;
    selectedTeacher = teacherClassCharacter || null;
    updateTeacherDisplay();
    updateTemplateOptions();
    updateCertificateName();
    renderLetters();
  }
  renderTeacherStudents();
  setCloudStatus(`${student.student_name} was removed from the class.`);
}

function updateCloudAccountControls() {
  const signedIn = Boolean(cloudUser);
  const isTeacher = accountMode === "teacher";
  const challengeSelectors = [
    "#parentModal > .parent-intro",
    "#parentQuestion",
    "label[for='parentAnswer']",
    "#parentAnswer",
    "#parentFeedback",
    "#parentUnlock"
  ];
  // Setup always asks the grown-up question, even with a saved sign-in.
  const skipChallenge = signedIn && (!pendingFirstLaunch || isTeacher);
  document.querySelector("#parentSignedIn").hidden = !signedIn;
  document.querySelector("#accountRolePicker").hidden = signedIn;
  document.querySelector("#parentSignInHint").hidden = signedIn;
  document.querySelector("#parentSignIn").hidden = signedIn;
  document.querySelector("#parentSignUp").hidden = signedIn;
  challengeSelectors.forEach((selector) => {
    document.querySelector(selector).hidden = skipChallenge;
  });
  ["parentEmail", "parentPassword"].forEach((id) => {
    const input = document.querySelector(`#${id}`);
    const label = document.querySelector(`label[for="${id}"]`);
    input.hidden = signedIn;
    if (label) label.hidden = signedIn;
  });
  document.querySelector("#parentEditChildName").hidden = !signedIn || isTeacher;
  document.querySelector("#teacherControls").hidden = !signedIn || !isTeacher;
  document.querySelector("#parentReset").textContent = isTeacher
    ? "Reset this student's learning progress"
    : "Reset all learning progress";
  updateAccountDisplay();
}

function authErrorMessage(error) {
  const message = String(error?.message || "");
  if (/missing email or phone/i.test(message)) return "Please enter your email address.";
  return message;
}

async function signInParent() {
  if (!cloudClient) {
    setCloudStatus("Supabase is not configured.", true);
    return;
  }
  const email = document.querySelector("#parentEmail").value.trim();
  const password = document.querySelector("#parentPassword").value;
  if (!email) {
    setCloudStatus("Please enter your email address.", true);
    return;
  }
  if (!password) {
    setCloudStatus("Please enter your password.", true);
    return;
  }
  const { data, error } = await cloudClient.auth.signInWithPassword({ email, password });
  if (error) {
    setCloudStatus(authErrorMessage(error), true);
    return;
  }
  cloudUser = data.user;
  const savedMode = data.user.user_metadata?.abc_account_mode;
  if (!accountModeChoiceKnown && (savedMode === "teacher" || savedMode === "parent")) {
    setAccountMode(savedMode, false);
  }
  cloudProfileId = null;
  cloudSyncUnavailable = false;
  updateCloudAccountControls();
  await loadCloudProgress();
}

async function signUpParent() {
  if (!cloudClient) {
    setCloudStatus("Supabase is not configured.", true);
    return;
  }
  const email = document.querySelector("#parentEmail").value.trim();
  const password = document.querySelector("#parentPassword").value;
  if (!email) {
    setCloudStatus("Please enter your email address.", true);
    return;
  }
  if (!password) {
    setCloudStatus("Please enter your password.", true);
    return;
  }
  const { data, error } = await cloudClient.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: window.location.origin,
      data: { abc_account_mode: accountMode }
    }
  });
  if (error) {
    setCloudStatus(authErrorMessage(error), true);
    return;
  }
  if (!data.session) {
    setCloudStatus("Account created. Check your email to confirm it, then sign in.");
    return;
  }
  cloudUser = data.user;
  localStorage.setItem("abcAccountMode", accountMode);
  cloudSyncUnavailable = false;
  updateCloudAccountControls();
  await loadCloudProgress();
  openSetupTemplate();
}

// Saves to the account, clears this device and brings back the parental lock.
async function signOutParent() {
  clearTimeout(cloudSaveTimer);
  const saved = await saveCloudProgress().catch(() => false);
  const question = saved
    ? "Sign out? Progress is saved to your account and will return when you sign in."
    : "Progress could NOT be saved to your account. Sign out anyway and lose unsaved progress?";
  if (!window.confirm(question)) return;
  if (cloudClient) {
    const { error } = await cloudClient.auth.signOut() || {};
    if (error) throw error;
  }
  clearTimeout(cloudSaveTimer);
  cloudUser = null;
  cloudProfileId = null;
  cloudSyncUnavailable = false;
  activeStudentId = null;
  teacherClassId = null;
  teacherClassName = "";
  teacherClassTemplate = null;
  teacherClassCharacter = null;
  teacherStudents = [];
  localStorage.removeItem("abcActiveStudent");
  document.querySelector("#childName").value = "";
  document.querySelector("#parentPassword").value = "";
  updateCertificateName();
  clearDeviceProgress();
  beginSetup();
  openSetupUnlock();
  setCloudStatus("Signed out. Sign in to continue where you stopped.");
}

async function initializeCloudSession() {
  if (!cloudClient) return;
  const { data, error } = await cloudClient.auth.getSession();
  if (error) {
    setCloudStatus(`Supabase connection failed: ${error.message}`, true);
    return;
  }
  cloudUser = data.session?.user || null;
  const savedMode = cloudUser?.user_metadata?.abc_account_mode;
  if (!accountModeChoiceKnown && (savedMode === "teacher" || savedMode === "parent")) {
    setAccountMode(savedMode, false);
  } else {
    setAccountMode(accountMode, false);
  }
  updateCloudAccountControls();
  if (cloudUser) {
    await loadCloudProgress();
    if (accountMode === "teacher" && !activeStudentId && !pendingFirstLaunch) {
      beginSetup();
      openSetupUnlock();
    }
  }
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
  const item = forestLessonOpen
    ? getForestLesson(activeLetter)
    : letters.find(([letter]) => letter === activeLetter);
  if (!item) return;
  const [letter, defaultWord, defaultIcon, sound] = item;
  const [, word] = forestLessonOpen
    ? [letter, defaultWord, defaultIcon]
    : templateLesson(letter, defaultWord, defaultIcon);
  const spokenSound = letter === "B" ? "buh" : sound.replace(/\//g, "");
  speakNarration(`Big ${letter}. Little ${letter.toLowerCase()}. ${letter} says ${spokenSound}. ${letter} is for ${word}!`);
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

const wrongAnswerMessage = "Oops! Good try! Tap another one. You can do it!";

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
document.querySelector("#teacherButton").addEventListener("click", () => {
  if (!selectedTeacher) return;
  const message = `${selectedTeacher.name} stays with you for this adventure!`;
  showToast(`🔒 ${message}`);
  speakNarration(message);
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
    confirm.textContent = teacherConfirmLabel();
    playTone(560 + [...option.parentElement.children].indexOf(option) * 80, 0.1);
  });
});

document.querySelector("#teacherConfirm").addEventListener("click", async () => {
  if (!pendingTeacher) return;
  selectedTeacher = pendingTeacher;
  localStorage.setItem("abcTeacher", JSON.stringify(selectedTeacher));
  if (accountMode === "teacher") {
    teacherClassCharacter = selectedTeacher;
    try {
      await saveTeacherClassSettings();
    } catch (error) {
      setCloudStatus(`Could not save the class character: ${error.message}`, true);
      return;
    }
  }
  scheduleCloudSave();
  updateTeacherDisplay();
  document.querySelector("#teacherModal").hidden = true;
  if (pendingFirstLaunch) finishSetup();
  showMapReady(`${selectedTeacher.name} is ready! Tap Let's play.`);
});

updateTeacherDisplay();
const parentGuideSeen = localStorage.getItem("abcParentGuideSeen") === "true";
if (!parentGuideSeen || !selectedTeacher || localStorage.getItem("abcSetupPending") === "true") {
  beginSetup();
  setTimeout(parentGuideSeen ? openSetupUnlock : openParentGuide, 250);
}
document.querySelector("#parentGuideContinue").addEventListener("click", () => {
  localStorage.setItem("abcParentGuideSeen", "true");
  document.querySelector("#parentGuideModal").hidden = true;
  openSetupUnlock();
});
document.querySelectorAll("[data-template-set]").forEach((option) => {
  option.addEventListener("click", async () => {
    selectedTemplateSet = Number(option.dataset.templateSet);
    localStorage.setItem("abcAlphabetTemplate", String(selectedTemplateSet));
    if (accountMode === "teacher") {
      teacherClassTemplate = selectedTemplateSet;
      try {
        await saveTeacherClassSettings();
      } catch (error) {
        setCloudStatus(`Could not save the class template: ${error.message}`, true);
        return;
      }
    }
    updateTemplateOptions();
    scheduleCloudSave();
    document.querySelector("#templateModal").hidden = true;
    if (pendingFirstLaunch) openTeacherSelection();
  });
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
document.querySelector("#closeParent").addEventListener("click", () => {
  document.querySelector("#parentModal").hidden = true;
});
document.querySelector("#parentUnlock").addEventListener("click", unlockParentArea);
document.querySelector("#parentAnswer").addEventListener("keydown", (event) => {
  if (event.key === "Enter") unlockParentArea();
});
document.querySelector("#parentSignIn").addEventListener("click", () => {
  signInParent().then(openSetupTemplate).catch((error) => setCloudStatus(`Sign-in failed: ${error.message}`, true));
});
document.querySelector("#parentRoleButton").addEventListener("click", () => setAccountMode("parent"));
document.querySelector("#teacherRoleButton").addEventListener("click", () => setAccountMode("teacher"));
document.querySelector("#teacherSaveClass").addEventListener("click", () => {
  saveTeacherClass().catch((error) => setCloudStatus(`Could not save the class: ${error.message}`, true));
});
document.querySelector("#teacherOpenAddStudent").addEventListener("click", openTeacherStudentForm);
document.querySelector("#teacherAddStudent").addEventListener("click", () => {
  addTeacherStudent().catch((error) => setCloudStatus(`Could not add the student: ${error.message}`, true));
});
document.querySelector("#teacherStudentCancel").addEventListener("click", closeTeacherStudentForm);
document.querySelector("#teacherStudentCancelButton").addEventListener("click", closeTeacherStudentForm);
document.querySelector("#teacherStudentName").addEventListener("keydown", (event) => {
  if (event.key === "Enter") addTeacherStudent().catch((error) => {
    document.querySelector("#teacherStudentFeedback").textContent = `Could not add the student: ${error.message}`;
  });
});
document.querySelector("#teacherOpenStudent").addEventListener("click", () => {
  activateTeacherStudent(document.querySelector("#teacherStudentSelect").value)
    .catch((error) => setCloudStatus(`Could not open the student: ${error.message}`, true));
});
document.querySelector("#teacherRemoveStudent").addEventListener("click", () => {
  removeTeacherStudent().catch((error) => setCloudStatus(`Could not remove the student: ${error.message}`, true));
});
document.querySelector("#parentSignUp").addEventListener("click", () => {
  signUpParent().catch((error) => setCloudStatus(`Account creation failed: ${error.message}`, true));
});
document.querySelector("#parentSignOut").addEventListener("click", () => {
  signOutParent().catch((error) => setCloudStatus(`Sign-out failed: ${error.message}`, true));
});
document.querySelector("#parentReset").addEventListener("click", () => {
  const message = accountMode === "teacher"
    ? "Reset this student's stars and letters? Their class friend and template will stay the same."
    : "Reset all stars and letters? The friend and template will be chosen again.";
  if (window.confirm(message)) {
    document.querySelector("#parentModal").hidden = true;
    resetProgress();
  }
});
setAccountMode(accountMode, false);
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
      const openModal = document.querySelector(".teacher-modal:not([hidden]), .tutorial-modal:not([hidden]), .forest-story-modal:not([hidden]), .forest-quest-modal:not([hidden]), .badge-modal:not([hidden]), .village-modal:not([hidden]), .learning-card:not([hidden]), .game-modal:not([hidden]), .chapter-letters-modal:not([hidden])");
      if (version === narrationVersion && !openModal && soundEnabled) {
        lionTalk("Hello, kids! I'm Benny. Let's learn the alphabet together!", "Roar-hello, kids!");
      }
    }, 350);
  }
}, { once: true });

completeButton.addEventListener("click", () => {
  if (!activeLetter) return;
  if (forestLessonOpen && completeButton.dataset.action === "back-to-forest") {
    stopNarration();
    learningCard.hidden = true;
    forestLessonOpen = false;
    updateForestPath();
    const allFound = getForestLessons().every(([letter]) => chapterProgress(0, completed).has(letter));
    if (allFound && !forestFinalChallengePending()) {
      completeForestStory(false);
    } else {
      if (allFound) forestStage = 7;
      document.querySelector("#forestQuestModal").hidden = true;
      document.querySelector("#forestStoryModal").hidden = false;
      document.querySelector("#forestGameOptions").hidden = true;
      updateForestStory();
      speakNarration(forestStoryNarration());
    }
    return;
  }
  if (forestLessonOpen && replayChapter === 0) {
    replayProgress.add(activeLetter);
    saveReplay();
  } else if (!completed.has(activeLetter)) {
    completed.add(activeLetter);
    stars += 1;
    updateProgress();
    completeButton.querySelector("span:first-child").textContent = "Completed!";
    completeButton.classList.add("celebrate");
    starCount.closest(".score-pill").classList.add("celebrate");
    playTone(660, 0.12);
    setTimeout(() => playTone(820, 0.16), 130);
    if (!forestLessonOpen) showToast(`Great job! You found ${activeLetter}!`);
    setTimeout(() => {
      completeButton.classList.remove("celebrate");
      starCount.closest(".score-pill").classList.remove("celebrate");
    }, 550);
  } else {
    if (!forestLessonOpen) showToast(`${activeLetter} is already complete`);
  }
  renderLetters();
  const activeButton = [...letterGrid.children].find(
    (button) => button.textContent === activeLetter
  );
  activeButton?.classList.add("celebrate");
  if (forestLessonOpen) {
    const lesson = getForestLesson(activeLetter);
    const successMessage = `Yay! You found it! ${lesson[0]} is for ${lesson[1]}!`;
    showCorrectAnswer(learningFeedback, successMessage);
    completeButton.dataset.action = "back-to-forest";
    completeButton.querySelector("span:first-child").textContent = "Back to forest";
    speakNarration(successMessage);
    const foundIndex = "ABCDEF".indexOf(activeLetter);
    if (foundIndex >= 0) {
      forestStage = foundIndex <= 2
        ? foundIndex + 1
        : foundIndex + 2;
    }
  }
});

document.querySelector("#closeForestStory").addEventListener("click", () => {
  document.querySelector("#forestStoryModal").hidden = true;
  document.querySelector("#forestQuestModal").hidden = true;
  stopNarration();
});
document.querySelector("#closeForestQuest").addEventListener("click", () => {
  document.querySelector("#forestQuestModal").hidden = true;
  document.querySelector("#forestStoryModal").hidden = false;
  stopNarration();
});

document.querySelector("#forestNext").addEventListener("click", (event) => {
  const next = event.currentTarget;
  if (next.dataset.action === "next-picture") {
    delete next.dataset.action;
    if (forestChallengeCorrect < 3) {
      next.hidden = true;
      forestChallengeRound();
    } else {
      const message = "Yay! You have completed the challenge!";
      document.querySelector("#forestGameOptions").hidden = true;
      document.querySelector("#forestStoryCopy").textContent = `🎉 ${message}`;
      const feedback = document.querySelector("#forestFeedback");
      feedback.textContent = "";
      feedback.classList.remove("answer-feedback-correct", "answer-feedback-wrong");
      next.textContent = "Continue →";
      next.dataset.action = "challenge-done";
      speakNarration(message);
    }
  } else if (next.dataset.action === "challenge-done") {
    delete next.dataset.action;
    if (forestStage === 7) {
      completeForestStory();
    } else {
      forestStage = 4;
      updateForestStory();
      speakNarration(document.querySelector("#forestStoryCopy").textContent);
    }
  } else if (forestStage < 3 ||  (forestStage >= 4 && forestStage <= 6)) {
    openForestQuest();
  } else if (isForestChallengeStage()) {
    startForestChallenge();
  }
});

document.querySelector("#forestQuestNext").addEventListener("click", () => {
  const forestLessons = getForestLessons();
  if (forestQuestRevealedLetter !== forestQuestToken(forestLessons[forestLessonIndex(forestStage)][0])) return;
  const item = forestLessons[forestLessonIndex(forestStage)];
  document.querySelector("#forestQuestModal").hidden = true;
  speakNarration(`${item[0]} is for ${item[1]}. ${item[0]}, ${item[1]}!`);
  forestLessonOpen = true;
  openLetter(...item);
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
        gameResult.textContent = wrongAnswerMessage;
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
  document.querySelector("#forestStoryCopy").textContent =
    "Look at the picture below, then tap the letter its name starts with.";
  const feedback = document.querySelector("#forestFeedback");
  feedback.textContent = "";
  feedback.classList.remove("answer-feedback-correct", "answer-feedback-wrong");
  const options = document.querySelector("#forestGameOptions");
  options.hidden = false;
  forestChallengeCorrect = 0;
  forestChallengeRound();
}

function forestChallengeRound() {
  const forestLessons = getForestLessons();
  const answerItems = forestStage === 7 ? forestLessons.slice(3, 6) : forestLessons.slice(0, 3);
  forestChallengeAnswer = answerItems[forestChallengeCorrect % answerItems.length];
  const distractors = forestStage === 7 ? forestLessons.slice(0, 3) : forestLessons.slice(3, 6);
  const choices = [forestChallengeAnswer, ...distractors.sort(() => Math.random() - 0.5).slice(0, 2)]
    .sort(() => Math.random() - 0.5);
  const options = document.querySelector("#forestGameOptions");
  const feedback = document.querySelector("#forestFeedback");
  feedback.textContent = "";
  feedback.classList.remove("answer-feedback-correct", "answer-feedback-wrong");
  options.innerHTML = `<p>Picture ${forestChallengeCorrect + 1} of 3: Tap the letter that starts the word <strong>${forestChallengeAnswer[1]}</strong>.</p>`;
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
          const result = forestStage === 7 ? "complete" : "passed";
          if (replayChapter === 0) {
            replayForestChallengePassed = result;
            saveReplay();
          } else {
            localStorage.setItem("abcForestChallenge", result);
            scheduleCloudSave();
          }
        }
        speakNarration(feedback);
        const next = document.querySelector("#forestNext");
        next.textContent = "Next →";
        next.dataset.action = "next-picture";
        next.hidden = false;
      } else {
        showWrongAnswer(document.querySelector("#forestFeedback"), wrongAnswerMessage);
      }
    });
    options.appendChild(button);
  });
  speakNarration(`Tap the letter that starts the word ${forestChallengeAnswer[1]}.`);
}

function completeForestStory(narrate = true) {
  if (completed.has("A") && completed.has("B") && completed.has("C") &&
      completed.has("D") && completed.has("E") && completed.has("F")) {
    if (localStorage.getItem("abcBadgeForest") !== "earned") {
      stars += 3;
      localStorage.setItem("abcBadgeForest", "earned");
      updateProgress();
    }
    document.querySelector("#forestQuestModal").hidden = true;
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
    copy.textContent = "Fifi has 6 packages for her animal friends. For each one: find the picture, spell the word, then deliver it!";
    showQuestSteps(copy, villageSteps);
    next.textContent = deliveries.size ? "Continue the deliveries" : "Help Fifi deliver";
    speakNarration(copy.firstChild.textContent, "luna");
    return;
  }
  if (villagePhase === "delivered") {
    const nextLesson = villageLessons.find(({ letter }) => !deliveries.has(letter));
    const praise = `Yay! ${lesson.friend} got the ${word} package!`;
    const message = nextLesson
      ? `${praise} Next, let's deliver the package for letter ${nextLesson.letter}. Tap the big button!`
      : `${praise} You delivered all the packages! Tap the big button to celebrate!`;
    copy.textContent = message;
    next.textContent = nextLesson ? `Deliver letter ${nextLesson.letter} →` : "Celebrate with the villagers!";
    speakNarration(message, "luna");
    return;
  }

  copy.textContent = `📦 Package ${villageIndex + 1} of 6 is for letter ${lesson.letter}. Do 3 steps to send it!`;
  showQuestSteps(copy, villageSteps, villagePhase);
  next.hidden = true;
  const choices = shuffleChoices([0, 1, 2].map((offset) => villageLessons[(villageIndex + offset) % villageLessons.length]));
  if (villagePhase === "match") {
    prompt.textContent = `Step 1: Tap the picture that starts with ${lesson.letter}.`;
  } else if (villagePhase === "spell") {
    prompt.innerHTML = `<span class="prompt-picture" aria-hidden="true">${icon}</span> <span>Step 2: Tap the missing letter: _${word.slice(1).toUpperCase()}</span>`;
  } else {
    prompt.textContent = `Step 3: Who gets the package? Tap the animal whose name starts with ${lesson.letter}.`;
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
        showWrongAnswer(feedback, wrongAnswerMessage, "luna");
        return;
      }
      button.classList.add("correct");
      options.querySelectorAll("button").forEach((option) => { option.disabled = true; });
      celebrateCorrectAnswer(button);
      if (villagePhase === "deliver") {
        deliveries.add(lesson.letter);
        saveReplay();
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
          villagePhase === "match" ? `Yay! You found it! ${lesson.letter} is for ${word}!` : `Hooray! You spelled ${word}! Super job!`
        );
        next.textContent = villagePhase === "match" ? "Next: spell the word →" : "Next: deliver it →";
        next.hidden = false;
        speakNarration(feedback.textContent, "luna");
      }
    });
    options.appendChild(button);
  });
  const narration = villagePhase === "spell" ? `Step 2: Tap the missing letter to spell ${word}.` : prompt.textContent;
  const packageIntro = villagePhase === "match" ? `Package ${villageIndex + 1} is for letter ${lesson.letter}. ` : "";
  speakNarration(packageIntro + narration, "luna");
}

const villageSteps = [["match", "🔍 1. Find"], ["spell", "✏️ 2. Spell"], ["deliver", "🚚 3. Deliver"]];
const treasureSteps = [["identify", "🔠 1. Big"], ["lowercase", "🔡 2. Small"], ["missing", "🔍 3. Hidden"], ["word", "✏️ 4. Spell"]];
const rainbowSteps = [["match", "🔍 1. Find"], ["spell", "✏️ 2. Spell"], ["sequence", "❓ 3. Hidden"]];
// Castle plays one of these per letter, so they are not numbered.
const castleGames = [["picture", "🔍 Picture"], ["small", "🔡 Small letter"], ["hidden", "❓ Hidden"]];

function showQuestSteps(container, questSteps, phase) {
  const steps = document.createElement("span");
  steps.className = "village-steps";
  questSteps.forEach(([id, label]) => {
    const step = document.createElement("span");
    step.textContent = label;
    if (id === phase) {
      step.classList.add("current");
      step.setAttribute("aria-current", "step");
    }
    steps.appendChild(step);
  });
  container.appendChild(steps);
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
    const message = "Ruby found a treasure map! Let's open the treasure chest. Every letter has 4 easy steps!";
    copy.textContent = message;
    showQuestSteps(copy, treasureSteps);
    next.textContent = clues.size ? "Continue the treasure hunt →" : "Start the treasure hunt →";
    speakNarration(message, "poppy");
    return;
  }
  if (treasurePhase === "solved") {
    const nextLesson = treasureLessons.find(([clueLetter]) => !clues.has(clueLetter));
    const praise = `Hooray! You spelled ${word}! Super job!`;
    const message = nextLesson
      ? `${praise} Next, let's find letter ${nextLesson[0]}. Tap the big button!`
      : `${praise} You solved all the clues! Tap the big button to open the treasure!`;
    copy.textContent = message;
    next.textContent = nextLesson ? `Find letter ${nextLesson[0]} →` : "Open the treasure chest!";
    speakNarration(message, "poppy");
    return;
  }

  copy.innerHTML = `Clue ${treasureIndex + 1} of 6: ${letter} is for ${word} <span class="treasure-copy-icon" aria-hidden="true">${icon}</span>`;
  showQuestSteps(copy, treasureSteps, treasurePhase);
  next.hidden = true;
  let narration;
  if (treasurePhase === "identify") {
    prompt.textContent = `Step 1: Tap the big letter ${letter}.`;
    narration = `Clue ${treasureIndex + 1}. ${letter} is for ${word}! ${prompt.textContent}`;
  } else if (treasurePhase === "lowercase") {
    prompt.textContent = `Step 2: Now tap the small letter ${letter.toLowerCase()}.`;
    narration = prompt.textContent;
  } else if (treasurePhase === "missing") {
    const alphabetIndex = letters.findIndex(([item]) => item === letter);
    prompt.textContent = `Step 3: Which letter is missing? ${letters[alphabetIndex - 1][0]}  ❓  ${letters[alphabetIndex + 1][0]}`;
    narration = `Step 3: Which letter is missing? ${letters[alphabetIndex - 1][0]}, hmm, ${letters[alphabetIndex + 1][0]}.`;
  } else {
    prompt.innerHTML = `<span class="prompt-picture" aria-hidden="true">${icon}</span> <span>Step 4: Tap the missing letter: _${word.slice(1).toUpperCase()}</span>`;
    narration = `Step 4: Tap the missing letter to spell ${word}.`;
  }

  const alphabetIndex = letters.findIndex(([item]) => item === letter);
  const choiceItems = treasurePhase === "identify" || treasurePhase === "lowercase"
    ? [
      { value: letter, display: letter },
      { value: letter.toLowerCase(), display: letter.toLowerCase() },
      { value: letters[alphabetIndex - 1][0], display: letters[alphabetIndex - 1][0] }
    ]
    : [0, 1, 2].map((offset) => {
      const choice = treasureLessons[(treasureIndex + offset) % treasureLessons.length][0];
      return { value: choice, display: choice };
    });
  const choices = shuffleChoices(choiceItems);
  choices.forEach(({ value: choice, display }) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = display;
    button.setAttribute("aria-label", display === display.toLowerCase() ? `lowercase ${display}` : `uppercase ${display}`);
    button.addEventListener("click", () => {
      const correctChoice = treasurePhase === "lowercase" ? letter.toLowerCase() : letter;
      if (choice !== correctChoice) {
        showWrongAnswer(feedback, wrongAnswerMessage, "poppy");
        return;
      }
      button.classList.add("correct");
      options.querySelectorAll("button").forEach((option) => { option.disabled = true; });
      celebrateCorrectAnswer(button);
      if (treasurePhase === "word") {
        clues.add(letter);
        saveReplay();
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
          treasurePhase === "identify" ? `Yay! You found big ${letter}!`
            : treasurePhase === "lowercase" ? `Yay! You found small ${letter.toLowerCase()}!`
              : `Yay! ${letter} was hiding there!`
        );
        next.textContent = treasurePhase === "identify" ? "Next: small letter →"
          : treasurePhase === "lowercase" ? "Next: hidden letter →" : "Next: spell the word →";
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
  // Same words as the picture choices, so the message and spelling always match.
  const [letter, word, icon] = rainbowLesson;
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
    const message = "Oh no! The rainbow lost its colours! Let's paint it again. Every colour has 3 easy steps!";
    copy.textContent = message;
    showQuestSteps(copy, rainbowSteps);
    next.textContent = restoredColors.size ? "Continue painting →" : "Paint the rainbow →";
    speakNarration(message);
    return;
  }
  if (rainbowPhase === "restored") {
    const nextLesson = rainbowLessons.find(([item]) => !restoredColors.has(item));
    const praise = "Yay! You painted a rainbow colour!";
    const message = nextLesson
      ? `${praise} Next, let's find letter ${nextLesson[0]}. Tap the big button!`
      : `${praise} The rainbow is finished! Tap the big button to see it!`;
    copy.textContent = message;
    next.textContent = nextLesson ? `Find letter ${nextLesson[0]} →` : "See the shining rainbow!";
    speakNarration(message);
    return;
  }

  copy.textContent = `🌈 Colour ${rainbowIndex + 1} of 8 is for letter ${letter}. Do 3 steps to paint it!`;
  showQuestSteps(copy, rainbowSteps, rainbowPhase);
  next.hidden = true;
  let narration;
  if (rainbowPhase === "match") {
    prompt.textContent = `Step 1: Tap the picture that starts with ${letter}.`;
    narration = `Colour ${rainbowIndex + 1} is for letter ${letter}. ${prompt.textContent}`;
  } else if (rainbowPhase === "spell") {
    prompt.innerHTML = `<span class="prompt-picture" aria-hidden="true">${icon}</span> <span>Step 2: Tap the missing letter: _${word.slice(1).toUpperCase()}</span>`;
    narration = `Step 2: Tap the missing letter to spell ${word}.`;
  } else {
    const sequence = alphabetSequence(18 + rainbowIndex);
    prompt.textContent = `Step 3: Which letter is missing? ${sequence.map((item) => item === "_" ? "❓" : item).join("  ")}`;
    narration = `Step 3: Which letter is missing? ${sequence.map((item) => item === "_" ? "hmm" : item).join(", ")}.`;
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
        showWrongAnswer(feedback, wrongAnswerMessage);
        return;
      }
      button.classList.add("correct");
      options.querySelectorAll("button").forEach((option) => { option.disabled = true; });
      celebrateCorrectAnswer(button);
      if (rainbowPhase === "sequence") {
        restoredColors.add(letter);
        saveReplay();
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
          rainbowPhase === "match" ? `Yay! You found it! ${letter} is for ${word}!` : `Hooray! You spelled ${word}! Super job!`
        );
        next.textContent = rainbowPhase === "match" ? "Next: spell the word →" : "Next: hidden letter →";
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
  const [letter, word] = letters[castleIndex];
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
  const rest = document.querySelector("#castleRest");
  // 26 letters in 5 short rounds; the last round takes the spare letter.
  const round = Math.min(Math.floor(castleIndex / 5), 4);
  const roundLetters = letters.slice(round * 5, round === 4 ? letters.length : round * 5 + 5);
  const roundDone = roundLetters.filter(([item]) => answers.has(item)).length;
  const roundStars = document.querySelector("#castleProgress");
  roundStars.textContent = "⭐".repeat(roundDone) + "⚪".repeat(roundLetters.length - roundDone);
  roundStars.setAttribute("aria-label", `${roundDone} of ${roundLetters.length} letters done in this round`);
  feedback.textContent = "";
  options.replaceChildren();
  activity.hidden = castlePhase !== "question";
  next.hidden = false;
  rest.hidden = true;
  if (castlePhase === "intro") {
    let message = "Welcome to Alphabet Castle! Play a few little games and win a star. Then you can take a rest!";
    next.textContent = "Start the games →";
    if (castleIndex > 0) {
      // Letters are played in order, so the one before the next letter is where the child stopped.
      const [lastLetter, lastWord] = letters[castleIndex - 1];
      message = `Welcome back! Last time you stopped at ${lastLetter} for ${lastWord}. Now let's play letter ${letter}!`;
      const art = document.createElement("span");
      art.className = "castle-win";
      art.setAttribute("aria-hidden", "true");
      art.textContent = `👋 ${lastLetter}${lastLetter.toLowerCase()} ${letters[castleIndex - 1][2]}`;
      copy.replaceChildren(art, message);
      next.textContent = `Play letter ${letter} →`;
    } else {
      copy.textContent = message;
    }
    showQuestSteps(copy, castleGames);
    speakNarration(message, guide.id);
    return;
  }
  const type = castleIndex % 3;
  if (castlePhase === "solved") {
    const nextLesson = letters.find(([item]) => !answers.has(item));
    const roundFinished = nextLesson && roundDone === roundLetters.length;
    let picture = `${letter}${letter.toLowerCase()} ${letters[castleIndex][2]}`;
    let message = `Yay! ${letter} is for ${word}!`;
    let spoken = `${message} Tap the big button!`;
    let nextLabel = nextLesson && `Play letter ${nextLesson[0]} →`;
    if (!nextLesson) {
      picture = "🏆";
      message = "Hooray! You did all your letters!";
      spoken = `${message} Tap the big button to get your award!`;
      nextLabel = "Get my award! 🏆";
    } else if (roundFinished) {
      picture = "🌟";
      message = "Hooray! You won a star! Play more, or take a rest?";
      spoken = `Yay! ${letter} is for ${word}! ${message}`;
      nextLabel = "Play more →";
      rest.hidden = false;
    }
    const art = document.createElement("span");
    art.className = "castle-win";
    art.setAttribute("aria-hidden", "true");
    art.textContent = picture;
    copy.replaceChildren(art, message);
    next.textContent = nextLabel;
    speakNarration(spoken, guide.id);
    return;
  }

  copy.textContent = `👑 Round ${round + 1} of 5 · Letter ${letter}`;
  showQuestSteps(copy, castleGames, castleGames[type][0]);
  next.hidden = true;
  let narration;
  if (type === 0) {
    prompt.textContent = `Tap the picture that starts with ${letter}.`;
    narration = prompt.textContent;
  } else if (type === 1) {
    prompt.textContent = `This is big ${letter}. Now tap small ${letter.toLowerCase()}.`;
    narration = prompt.textContent;
  } else {
    const sequence = alphabetSequence(castleIndex);
    prompt.textContent = `Which letter is missing? ${sequence.map((item) => item === "_" ? "❓" : item).join("  ")}`;
    narration = `Which letter is missing? ${sequence.map((item) => item === "_" ? "hmm" : item).join(", ")}.`;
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
        showWrongAnswer(feedback, wrongAnswerMessage, guide.id);
        return;
      }
      answers.add(letter);
      saveReplay();
      if (replayChapter !== 4) {
        localStorage.setItem("abcCastleAnswers", JSON.stringify([...castleAnswers]));
        updateHomeProgress();
        scheduleCloudSave();
      }
      celebrateCorrectAnswer(button);
      castlePhase = "solved";
      renderCastleStory();
    });
    options.appendChild(button);
  });
  document.querySelector("#castleHear").onclick = () => {
    if (!soundEnabled) showToast("Sound is off. Tap 🔇 to turn it on.");
    speakNarration(narration, guide.id);
  };
  speakNarration(narration, guide.id);
}

function updateCertificateName() {
  // Filled from the signed-in parent's child profile; otherwise left blank to write on.
  const name = document.querySelector("#childName").value.trim();
  const hasName = Boolean(name) && name !== "My learner";
  const line = document.querySelector("#certificateName");
  line.textContent = hasName ? name : "✏️";
  line.classList.toggle("filled", hasName);
  line.setAttribute("aria-label", hasName ? name : "Space to write your name");
}

function showCertificate() {
  updateCertificateName();
  document.querySelector("#castleModal").hidden = true;
  document.querySelector("#castleCertificate").hidden = false;
  document.querySelector("#certificateAlphabet").replaceChildren(...letters.map(([letter]) => {
    const item = document.createElement("span");
    item.textContent = letter;
    return item;
  }));
  updateHomeProgress();
  showTapCelebration(document.querySelector(".certificate-medal"), false);
  speakNarration("Hooray! You did it! You are an Alphabet Champion! We are so proud of you!");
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
document.querySelector("#castleRest").addEventListener("click", openHome);
document.querySelector("#closeCertificate").addEventListener("click", openHome);
document.querySelector("#certificateHome").addEventListener("click", openHome);
document.querySelectorAll("[data-replay-chapter]").forEach((button) => {
  button.addEventListener("click", () => {
    const index = Number(button.dataset.replayChapter);
    openHome();
    replayChapter = index;
    replayProgress = new Set();
    replayForestChallengePassed = false;
    saveReplay();
    openChapter(index, true);
  });
});
document.querySelector("#startNewAdventure").addEventListener("click", () => {
  if (window.confirm("Start a new adventure? This will erase your saved letters, stars, certificate, and chapter progress.")) {
    resetProgress();
  }
});
document.querySelector("#childName").addEventListener("change", () => {
  updateCertificateName();
  updateAccountDisplay();
  scheduleCloudSave();
});
document.querySelector("#parentEditChildName").addEventListener("click", openParentNameForm);
document.querySelector("#parentSaveName").addEventListener("click", saveParentNameAndContinue);
document.querySelector("#parentNameClose").addEventListener("click", closeParentNameForm);
document.querySelector("#parentNameCancel").addEventListener("click", closeParentNameForm);
document.querySelector("#childName").addEventListener("keydown", (event) => {
  if (event.key === "Enter") saveParentNameAndContinue();
});
document.querySelector("#accountButton").addEventListener("click", () => {
  if (cloudUser) toggleAccountMenu(document.querySelector("#accountMenu").hidden);
  else openParentArea().catch((error) => setCloudStatus(`Could not open parent area: ${error.message}`, true));
});
document.querySelector("#accountMenuParent").addEventListener("click", () => {
  toggleAccountMenu(false);
  openParentArea().catch((error) => setCloudStatus(`Could not open parent area: ${error.message}`, true));
});
document.querySelector("#accountMenuSignOut").addEventListener("click", () => {
  toggleAccountMenu(false);
  signOutParent().catch((error) => showToast(`Sign-out failed: ${error.message}`));
});
document.addEventListener("click", (event) => {
  if (!event.target.closest(".account")) toggleAccountMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") toggleAccountMenu(false);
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
