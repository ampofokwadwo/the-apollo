const soundMap = {
  w: "../src/assets/sounds/crash.mp3",
  a: "../src/assets/sounds/snare.mp3",
  s: "../src/assets/sounds/kick-bass.mp3",
  d: "../src/assets/sounds/tom-1.mp3",
  f: "../src/assets/sounds/tom-2.mp3",
  g: "../src/assets/sounds/tom-3.mp3",
  h: "../src/assets/sounds/tom-4.mp3"
};

const drumKeys = Object.keys(soundMap);
let challengeSequence = [];
let userSequence = [];
let round = 0;
let score = 0;
let acceptingInput = false; 

const startBtn = document.getElementById("start-challenge");
const statusDiv = document.getElementById("challenge-status");
const drumButtons = document.querySelectorAll(".drum");
const roundDisplay = document.getElementById("round-display");
const scoreDisplay = document.getElementById("score-display");

// Utility functions to enable/disable drum pads
function setDrumPadsActive(active) {
  drumButtons.forEach(btn => {
    if (active) {
      btn.classList.remove("disabled");
      btn.setAttribute("aria-disabled", "false");
    } else {
      btn.classList.add("disabled");
      btn.setAttribute("aria-disabled", "true");
    }
  });
}

// Play sound and animate
function playSound(key) {
  const soundFile = soundMap[key];
  if (soundFile) {
    const audio = new Audio(soundFile);
    audio.play();
    buttonAnimation(key);
  }
}

function buttonAnimation(key) {
  const btn = document.querySelector("." + key);
  if (!btn) return;
  btn.classList.add("pressed");
  setTimeout(() => btn.classList.remove("pressed"), 200);
}

// Visual feedback for wrong input
function wrongAnimation(key) {
  const btn = document.querySelector("." + key);
  if (!btn) return;
  btn.classList.add("wrong");
  setTimeout(() => btn.classList.remove("wrong"), 400);
}

// Play the sequence to the user
function playSequence(seq) {
  acceptingInput = false;
  setDrumPadsActive(false);
  let i = 0;
  statusDiv.textContent = `Watch the sequence! Round ${round}`;
  drumButtons.forEach(btn => btn.setAttribute("tabindex", "-1"));
  const interval = setInterval(() => {
    playSound(seq[i]);
    i++;
    if (i >= seq.length) {
      clearInterval(interval);
      acceptingInput = true;
      setDrumPadsActive(true);
      statusDiv.textContent = `Your turn! Repeat the sequence.`;
      userSequence = [];
      drumButtons.forEach(btn => btn.setAttribute("tabindex", "0"));
    }
  }, 700);
}

// Start a new round
function nextRound() {
  round++;
  score += 10;
  updateScoreboard();
  const nextKey = drumKeys[Math.floor(Math.random() * drumKeys.length)];
  challengeSequence.push(nextKey);
  playSequence(challengeSequence);
}

// Handle user input
function handleUserInput(key) {
  if (!acceptingInput) return;
  playSound(key);
  userSequence.push(key);
  const idx = userSequence.length - 1;
  if (userSequence[idx] !== challengeSequence[idx]) {
    statusDiv.textContent = "Wrong! Game Over. Press Start Challenge to try again.";
    wrongAnimation(key);
    acceptingInput = false;
    setDrumPadsActive(false);
    updateScoreboard();
    challengeSequence = [];
    round = 0;
    score = 0;
    return;
  }
  if (userSequence.length === challengeSequence.length) {
    statusDiv.textContent = "Correct! Get ready for the next round...";
    acceptingInput = false;
    setDrumPadsActive(false);
    setTimeout(nextRound, 1000);
  }
}

// Update scoreboard
function updateScoreboard() {
  roundDisplay.textContent = `Round: ${round}`;
  scoreDisplay.textContent = `Score: ${score}`;
}

// Start challenge event
startBtn.addEventListener("click", () => {
  challengeSequence = [];
  userSequence = [];
  round = 0;
  score = 0;
  statusDiv.textContent = "Get ready!";
  updateScoreboard();
  setTimeout(nextRound, 800);
});

// Drum button click
drumButtons.forEach(btn => {
  btn.addEventListener("click", function () {
    if (btn.classList.contains("disabled")) return;
    const key = this.innerHTML.toLowerCase();
    if (acceptingInput) handleUserInput(key);
  });
});

// Keyboard support
document.addEventListener("keydown", event => {
  const key = event.key.toLowerCase();
  if (drumKeys.includes(key)) {
    const btn = document.querySelector("." + key);
    if (btn && !btn.classList.contains("disabled") && acceptingInput) {
      handleUserInput(key);
    }
  }
});

// Initialize scoreboard and disable pads on load
updateScoreboard();
setDrumPadsActive(false);