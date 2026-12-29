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
const adventureView = document.querySelector("#adventureView");
const letterGrid = document.querySelector("#letterGrid");
const learningCard = document.querySelector("#learningCard");
const learningLetter = document.querySelector("#learningLetter");
const learningWord = document.querySelector("#learningWord");
const learningSound = document.querySelector("#learningSound");
const wordPicture = document.querySelector("#wordPicture");
const completeButton = document.querySelector("#completeButton");
const starCount = document.querySelector("#starCount");
const completedCount = document.querySelector("#completedCount");
const soundButton = document.querySelector("#soundButton");
const toast = document.querySelector("#toast");
const gameModal = document.querySelector("#gameModal");
const gameLetter = document.querySelector("#gameLetter");
const gameOptions = document.querySelector("#gameOptions");
const gameResult = document.querySelector("#gameResult");
let gameAnswer = null;

let activeLetter = null;
let soundEnabled = true;
let completed = new Set(JSON.parse(localStorage.getItem("abcCompleted") || "[]"));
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
let storyIndex = 0;
let storyPlaying = false;
let forestStage = 0;
let forestChallengeAnswer = null;
let forestChallengeCorrect = 0;
const islandStory = [
  "Hello, explorer!",
  "The magical letters flew away!",
  "Benny needs your help.",
  "Let's find the lost letters!",
  "Ready? Let's play!"
];

function chooseChildFriendlyVoice() {
  if (!("speechSynthesis" in window)) return null;
  const voices = speechSynthesis.getVoices();
  return voices.find((voice) =>
    /natural|google|samantha|zira|jenny/i.test(`${voice.name} ${voice.voiceURI}`)
  ) || voices.find((voice) => /^en/i.test(voice.lang)) || voices[0] || null;
}

function playCharacterGreetings() {
  if (!soundEnabled || !("speechSynthesis" in window)) return;
  const greetings = [
    ["Roar hello! I'm Benny. Pick a game and let's explore!", 1.08],
    ["Hoo hoo! I'm Fifi. Get ready for a fun surprise!", 1.28],
    ["Hi there! I'm Ruby. The island adventure is this way!", 1.38]
  ];
  speechSynthesis.cancel();
  let index = 0;
  function nextGreeting() {
    if (index >= greetings.length) return;
    const [text, pitch] = greetings[index];
    document.querySelector("#lionSpeech").innerHTML =
      `<span aria-hidden="true">${["🦁", "🦉", "🐰"][index]}</span><b>${text.split(".")[0]}!</b><small>${text.substring(text.indexOf(".") + 1).trim()}</small>`;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = chooseChildFriendlyVoice();
    utterance.pitch = pitch;
    utterance.rate = 0.9;
    utterance.volume = 0.9;
    utterance.onend = () => {
      index += 1;
      setTimeout(nextGreeting, 180);
    };
    speechSynthesis.speak(utterance);
  }
  nextGreeting();
}

function playIslandStory() {
  if (!soundEnabled) {
    document.querySelector("#storyLine").textContent = islandStory[storyIndex];
    storyIndex = (storyIndex + 1) % islandStory.length;
    return;
  }
  if (!("speechSynthesis" in window)) return;
  if (storyPlaying) {
    speechSynthesis.cancel();
    storyPlaying = false;
    document.querySelector("#storyReplay").textContent = "▶";
    return;
  }
  storyPlaying = true;
  storyIndex = 0;
  speechSynthesis.cancel();
  document.querySelector("#storyReplay").textContent = "■";

  function narrateNext() {
    if (!storyPlaying || storyIndex >= islandStory.length) {
      storyPlaying = false;
      document.querySelector("#storyReplay").textContent = "↻";
      return;
    }
    const phrase = islandStory[storyIndex];
    const line = document.querySelector("#storyLine");
    line.style.opacity = "0";
    setTimeout(() => {
      line.textContent = phrase;
      line.style.opacity = "1";
    }, 120);
    const utterance = new SpeechSynthesisUtterance(phrase);
    utterance.voice = chooseChildFriendlyVoice();
    utterance.rate = 0.82;
    utterance.pitch = 1.08;
    utterance.volume = 0.92;
    utterance.onend = () => {
      storyIndex += 1;
      setTimeout(narrateNext, 360);
    };
    speechSynthesis.speak(utterance);
  }
  narrateNext();
}

function lionTalk(message, bubbleLine) {
  if (!soundEnabled) {
    lionSpeech.innerHTML = `<strong>Benny is ready!</strong><span>Turn on sound to hear me.</span>`;
    return;
  }

  lionSpeech.innerHTML = `<strong>${bubbleLine}</strong>`;
  lionSpeaker.classList.add("lion-talking");

  if ("speechSynthesis" in window) {
    speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(message);
    utterance.voice = chooseChildFriendlyVoice();
    utterance.rate = 0.88;
    utterance.pitch = 1.25;
    utterance.volume = 0.9;
    utterance.onend = () => lionSpeaker.classList.remove("lion-talking");
    utterance.onerror = () => lionSpeaker.classList.remove("lion-talking");
    speechSynthesis.speak(utterance);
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
  if (!selectedTeacher) {
    pendingAdventureAction = () => showTutorial("letters", enterAdventure);
    openTeacherSelection();
    return;
  }
  showTutorial("letters", enterAdventure);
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
  if ("speechSynthesis" in window && soundEnabled) {
    speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(`${tutorial.title}. ${tutorial.text}`);
    utterance.voice = chooseChildFriendlyVoice();
    utterance.pitch = 1.12;
    utterance.rate = 0.88;
    speechSynthesis.speak(utterance);
  }
}

function enterAdventure() {
  homeView.hidden = true;
  adventureView.hidden = false;
  openIslandMap();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function openIslandMap() {
  document.querySelectorAll(".tab-button").forEach((tab) =>
    tab.classList.toggle("active", tab.dataset.tab === "map")
  );
  document.querySelector("#lettersPanel").hidden = true;
  document.querySelector("#mapPanel").hidden = false;
}

function openHome() {
  learningCard.hidden = true;
  adventureView.hidden = true;
  homeView.hidden = false;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderLetters() {
  letterGrid.innerHTML = "";
  letters.forEach(([letter, word, icon, sound]) => {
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

function openChapter(startLetter, endLetter) {
  if (startLetter === "A" && endLetter === "F") {
    openForestStory();
    return;
  }
  letterGrid.innerHTML = "";
  const startIndex = letters.findIndex(([letter]) => letter === startLetter);
  const endIndex = letters.findIndex(([letter]) => letter === endLetter);

  letters.slice(startIndex, endIndex + 1).forEach(([letter, word, icon, sound]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "letter-button";
    button.textContent = letter;
    button.setAttribute("aria-label", `Learn ${letter} for ${word}`);
    if (completed.has(letter)) button.classList.add("completed");
    button.addEventListener("click", () => openLetter(letter, word, icon, sound));
    letterGrid.appendChild(button);
  });

  document.querySelectorAll(".tab-button").forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.tab === "letters");
  });
  document.querySelector("#lettersPanel").hidden = false;
  document.querySelector("#mapPanel").hidden = true;
  document.querySelector("#lettersPanel").scrollIntoView({ behavior: "smooth", block: "start" });
  showToast(`${startLetter} to ${endLetter} adventure started!`);
  playTone(620, 0.12);
}

function openForestStory() {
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
  updateForestGuidePortrait();
  const guideName = selectedTeacher?.name || "Benny";
  speakForest(`Help ${guideName} restore the forest! Six magical letters have disappeared. Your guide needs your help to find them.`);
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
  if (forestStage < 3) {
    const letter = forestLessons[forestStage][0];
    const [word, icon] = [
      ["Apple", "🍎"],
      ["Ball", "🏐"],
      ["Cat", "🐱"]
    ][forestStage];
    storyCopy.textContent = `${letter} is for ${word}! ${icon} Help Benny bring this magical letter home.`;
    next.textContent = `Find letter ${letter}`;
  } else if (forestStage === 3) {
    storyCopy.textContent = "Forest challenge! Choose the picture Benny asks for to find all three letters.";
    next.textContent = "Start the forest challenge";
  } else if (forestStage <= 6) {
    const [letter, word, icon] = forestLessons[forestLessonIndex(forestStage)];
    storyCopy.textContent = `${letter} is for ${word}! ${icon} Help Benny return this final forest letter.`;
    next.textContent = `Find letter ${letter}`;
  } else {
    storyCopy.textContent = "All six forest letters are home. The forest is glowing with magic again!";
    next.hidden = true;
  }
  if (completed.size === 0 && forestStage === 0) {
    storyCopy.textContent =
      "Benny discovers six magical letters have disappeared from the forest. Start with A, then follow the roots to F!";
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
    const isAvailable = completed.has(letter) || index === 0 || completed.has("ABCDEF"[index - 1]);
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
    speakForest(`${lesson[0]} is for ${lesson[1]}. Help Benny find this letter!`);
    const next = document.querySelector("#forestNext");
    next.textContent = `Find letter ${lesson[0]}`;
  });
});

function speakForest(message) {
  if (!soundEnabled || !("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(message);
  utterance.voice = chooseChildFriendlyVoice();
  utterance.rate = 0.87;
  utterance.pitch = 1.12;
  speechSynthesis.speak(utterance);
}

function openLetter(letter, word, icon, sound) {
  activeLetter = letter;
  learningLetter.textContent = letter;
  learningWord.textContent = word;
  learningSound.textContent = `${letter} says ${sound}`;
  wordPicture.textContent = icon;
  learningCard.hidden = false;
  completeButton.queryState = completed.has(letter);
  completeButton.querySelector("span:first-child").textContent =
    completed.has(letter) ? "Completed!" : "I found it!";
  playTone(440, 0.08);
  if ("ABCDEF".includes(letter) && !completed.has(letter)) {
    document.querySelector("#forestStoryModal").hidden = true;
  }
}

function updateProgress() {
  starCount.textContent = stars;
  completedCount.textContent = completed.size;
  document.querySelector("#homeProgressText").textContent = `${completed.size} of 26 letters`;
  localStorage.setItem("abcStars", String(stars));
  localStorage.setItem("abcCompleted", JSON.stringify([...completed]));

  const chapters = [
    ["A", "F", 6],
    ["G", "L", 6],
    ["M", "R", 6],
    ["S", "Z", 8]
  ];
  chapters.forEach(([start, end, total], index) => {
    const startIndex = letters.findIndex(([letter]) => letter === start);
    const endIndex = letters.findIndex(([letter]) => letter === end);
    const count = letters.slice(startIndex, endIndex + 1).filter(([letter]) => completed.has(letter)).length;
    const progress = document.querySelector(`#chapterProgress${index}`);
    if (progress) progress.textContent = `${count} / ${total}`;
    const card = document.querySelector(`[data-chapter="${index}"]`);
    if (card) {
      card.classList.toggle("chapter-complete", count === total);
      card.classList.toggle("chapter-started", count > 0 && count < total);
      card.classList.toggle("locked", index > 0 && !arePreviousChaptersComplete(index));
    }
  });
  const castle = document.querySelector('[data-chapter="4"]');
  if (castle) {
    const unlocked = chapters.every(([start, end, total]) => {
      const startIndex = letters.findIndex(([letter]) => letter === start);
      const endIndex = letters.findIndex(([letter]) => letter === end);
      return letters.slice(startIndex, endIndex + 1).filter(([letter]) => completed.has(letter)).length === total;
    });
    castle.classList.toggle("locked", !unlocked);
    document.querySelector("#chapterProgress4").textContent = `${completed.size} / 26`;
  }
  updateHomeProgress();
}

function updateHomeProgress() {
  document.querySelectorAll("[data-home-chapter]").forEach((destination) => {
    const chapterIndex = Number(destination.dataset.homeChapter);
    const mapChapter = document.querySelector(`[data-chapter="${chapterIndex}"]`);
    const locked = mapChapter?.classList.contains("locked") ?? chapterIndex > 0;
    const complete = mapChapter?.classList.contains("chapter-complete") ?? false;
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
    const mapChapter = document.querySelector(`[data-chapter="${chapterIndex}"]`);
    const locked = mapChapter?.classList.contains("locked") ?? chapterIndex > 0;
    const complete = mapChapter?.classList.contains("chapter-complete") ?? false;
    checkpoint.classList.toggle("locked", locked);
    checkpoint.classList.toggle("complete", complete);
    checkpoint.classList.toggle("current", !locked && !complete);
    const lock = checkpoint.querySelector("small");
    if (lock) lock.textContent = locked ? "🔒" : complete ? "✓" : "";
  });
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
  stars = 0;
  activeLetter = null;
  learningCard.hidden = true;
  gameModal.hidden = true;
  localStorage.removeItem("abcCompleted");
  localStorage.removeItem("abcStars");
  localStorage.removeItem("abcTeacher");
  localStorage.removeItem("abcBadgeForest");
  localStorage.removeItem("abcForestChallenge");
  selectedTeacher = null;
  pendingTeacher = null;
  updateTeacherDisplay();
  document.querySelectorAll(".chapter-card").forEach((card) => {
    card.classList.remove("chapter-started", "chapter-complete", "chapter-selected");
  });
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

const teacherProfiles = {
  leo: {
    pitch: 1.08,
    rate: 0.9,
    greeting: [
      ["Hey hey, little explorer!", "Let's have a roaring good time!"],
      ["Pick a letter, and I will show you a new sound.", "Ready? Let's go!"]
    ]
  },
  luna: {
    pitch: 1.18,
    rate: 0.84,
    greeting: [
      ["Hoo, hoo! Hello, little learner!", "I have a bright adventure for us."],
      ["Choose a letter you want to discover.", "We will learn it together."]
    ]
  },
  poppy: {
    pitch: 1.35,
    rate: 0.94,
    greeting: [
      ["Hi hi, friend! Hop over here!", "I'm Poppy, and we're going to have fun!"],
      ["Tap any letter to begin.", "Let's bounce into learning!"]
    ]
  }
};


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
  const item = letters.find(([letter]) => letter === activeLetter);
  if (!item) return;
  const [letter, word, , sound] = item;
  if ("speechSynthesis" in window) {
    speechSynthesis.cancel();
    const phrase = new SpeechSynthesisUtterance(`${letter}. ${letter} says ${sound}. ${word}!`);
    phrase.rate = 0.82;
    phrase.pitch = 1.15;
    speechSynthesis.speak(phrase);
  }
  playTone(520, 0.16);
  setTimeout(() => playTone(660, 0.16), 180);
}

document.querySelector("#startButton").addEventListener("click", openAdventure);
document.querySelectorAll("[data-home-chapter]").forEach((destination) => {
  destination.addEventListener("click", () => {
    const chapterIndex = Number(destination.dataset.homeChapter);
    if (destination.classList.contains("locked")) {
      showToast("Finish the path before it to unlock this place!");
      playTone(180, 0.12);
      return;
    }
    requireTeacher(() => {
      enterAdventure();
      document.querySelector(`[data-chapter="${chapterIndex}"]`)?.click();
    });
    destination.addEventListener("pointerenter", () => {
      const messages = [
        "Benny says: Let's explore the forest!",
        "Fifi says: Deliver letters to the village!",
        "Ruby says: A treasure is waiting!",
        "Friends say: Bring back the rainbow!",
        "The castle says: Become an Alphabet Champion!"
      ];
      document.querySelector("#lionSpeech").innerHTML =
        `<span aria-hidden="true">${["🦁","🦉","🐰","🌈","🏆"][Number(destination.dataset.homeChapter)]}</span><b>${messages[Number(destination.dataset.homeChapter)]}</b>`;
    });
  });

  document.querySelectorAll("[data-map-chapter]").forEach((checkpoint) => {
    checkpoint.addEventListener("click", () => {
      if (checkpoint.classList.contains("locked")) {
        showToast("Finish the earlier island to unlock this place");
        playTone(180, 0.12);
        return;
      }
      const chapterIndex = Number(checkpoint.dataset.mapChapter);
      requireTeacher(() => {
        enterAdventure();
        document.querySelector(`[data-chapter="${chapterIndex}"]`)?.click();
      });
    });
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
});
document.querySelector("#listenButton").addEventListener("click", speakCurrent);

soundButton.addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  soundButton.setAttribute("aria-pressed", String(soundEnabled));
  soundButton.setAttribute("aria-label", soundEnabled ? "Turn sound off" : "Turn sound on");
  if (soundEnabled) {
    playTone(600, 0.12);
    startBackgroundMusic();
  } else {
    stopBackgroundMusic();
  }
});

document.addEventListener("pointerdown", () => {
  startBackgroundMusic();
  if (!lionGreetingPlayed && homeView && !homeView.hidden) {
    lionGreetingPlayed = true;
    setTimeout(() => lionTalk(
      "Hello, kids! I'm Leo. Let's learn the alphabet together!",
      "Roar-hello, kids!"
    ), 350);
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
  if (document.querySelector("#forestStoryModal") && "ABCDEF".includes(activeLetter)) {
    const foundIndex = "ABCDEF".indexOf(activeLetter);
    if (foundIndex >= 0) {
      forestStage = Math.max(forestStage, foundIndex <= 2 ? foundIndex + 1 : foundIndex + 2);
    }
    setTimeout(() => {
      learningCard.hidden = true;
      updateForestPath();
      if (forestStage >= 5 || ["A", "B", "C", "D", "E", "F"].every((letter) => completed.has(letter))) {
        completeForestStory();
      } else {
        document.querySelector("#forestStoryModal").hidden = false;
        updateForestStory();
      }
    }, 650);
  }
});

document.querySelector("#closeForestStory").addEventListener("click", () => {
  document.querySelector("#forestStoryModal").hidden = true;
});

document.querySelector("#forestNext").addEventListener("click", () => {
  if (forestStage < 3 || (forestStage >= 4 && forestStage <= 6)) {
    const item = forestLessons[forestLessonIndex(forestStage)];
    speakForest(`${item[0]} is for ${item[1]}. ${item[0]}, ${item[1]}!`);
    openLetter(...item);
  } else if (forestStage === 3) {
    startForestChallenge();
  }
});

document.querySelectorAll(".tab-button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".tab-button").forEach((tab) => tab.classList.remove("active"));
    button.classList.add("active");
    const showMap = button.dataset.tab === "map";
    document.querySelector("#lettersPanel").hidden = showMap;
    document.querySelector("#mapPanel").hidden = !showMap;
  });
});

document.querySelectorAll(".chapter-card").forEach((chapter) => {
  chapter.addEventListener("click", () => {
    if (chapter.classList.contains("locked")) {
      const next = Number(chapter.dataset.chapter);
      const previousNames = ["Alphabet Forest", "Animal Village", "Treasure Island", "Rainbow Mountain"];
      const previous = previousNames[next - 1];
      const mapMessage = document.querySelector("#mapGuideMessage");
      if (mapMessage) mapMessage.textContent = `Complete ${previous} first!`;
      showToast(`Finish ${previous} to unlock this destination`);
      playTone(180, 0.15);
      return;
    }
    document.querySelectorAll(".chapter-card").forEach((item) => item.classList.remove("chapter-selected"));
    chapter.classList.remove("chapter-selected");
    void chapter.offsetWidth;
    chapter.classList.add("chapter-selected");
    showTapCelebration(chapter);
    const mapMessage = document.querySelector("#mapGuideMessage");
    if (mapMessage) mapMessage.textContent = chapter.dataset.story;
    const [startLetter, endLetter] = chapter.dataset.range.split("-");
    setTimeout(() => openChapter(startLetter, endLetter), 300);
  });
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
        stars += 1;
        updateProgress();
        playTone(760, 0.18);
        showToast("You matched it!");
        setTimeout(startGame, 1100);
      } else {
        gameResult.textContent = "Nice try — choose again!";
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

function forestChallengeRound() {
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
        document.querySelector("#forestFeedback").textContent = `Yes! ${item[0]} is for ${item[1]}!`;
        if (forestChallengeCorrect === 3) {
          forestStage = 4;
          localStorage.setItem("abcForestChallenge", "passed");
          options.hidden = true;
          document.querySelector("#forestNext").hidden = false;
          updateForestStory();
        } else {
          setTimeout(forestChallengeRound, 700);
        }
      } else {
        playTone(190, 0.12);
        document.querySelector("#forestFeedback").textContent = "Almost! Look again and choose another letter.";
      }
    });
    options.appendChild(button);
  });
  speakForest(`Find ${forestChallengeAnswer[1]}. Which letter does it start with?`);
}

function completeForestStory() {
  if (completed.has("A") && completed.has("B") && completed.has("C") &&
      completed.has("D") && completed.has("E") && completed.has("F")) {
    if (localStorage.getItem("abcBadgeForest") !== "earned") {
      stars += 3;
      localStorage.setItem("abcBadgeForest", "earned");
      updateProgress();
    }
    document.querySelector("#forestStoryModal").hidden = true;
    document.querySelector("#forestBadgeModal").hidden = false;
    updateForestPath();
    speakForest("Hooray! You found the missing letters! The forest is magical again! You are a Forest Explorer!");
  }
}

document.querySelector("#forestBadgeContinue").addEventListener("click", () => {
  document.querySelector("#forestBadgeModal").hidden = true;
  openIslandMap();
  updateProgress();
});

document.querySelector("#gameButton").addEventListener("click", () =>
  requireTeacher(() => showTutorial("math", startGame))
);
document.querySelector("#closeGame").addEventListener("click", () => {
  gameModal.hidden = true;
});

learningCard.addEventListener("click", (event) => event.stopPropagation());
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") learningCard.hidden = true;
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
