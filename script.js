const timeLeftEl = document.getElementById("timeLeft");
const presets = [...document.querySelectorAll(".preset")];
const customForm = document.getElementById("customForm");
const minutesInput = document.getElementById("minutesInput");
const pauseResumeBtn = document.getElementById("pauseResume");
const resetBtn = document.getElementById("reset");
const candle = document.getElementById("candle");
const candleWrap = document.getElementById("candleWrap");
const flame = document.getElementById("flame");
const wick = document.querySelector(".wick");
const explosion = document.getElementById("explosion");

let totalSeconds = 0;
let remainingSeconds = 0;
let endTime = 0;
let timerId = null;
let isPaused = false;

const BASE_CANDLE_HEIGHT = 190;

function formatTime(total) {
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;

  if (hours > 0) {
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }

  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function updateDisplay() {
  timeLeftEl.textContent = formatTime(remainingSeconds);
}

function updateCandleVisual() {
  if (totalSeconds <= 0) {
    candle.style.height = `${BASE_CANDLE_HEIGHT}px`;
    candle.style.opacity = "1";
    flame.style.opacity = "1";
    wick.style.opacity = "1";
    wick.style.bottom = `${BASE_CANDLE_HEIGHT}px`;
    flame.style.bottom = `${BASE_CANDLE_HEIGHT + 16}px`;
    return;
  }

  const progress = Math.max(0, Math.min(1, remainingSeconds / totalSeconds));
  const currentHeight = Math.max(8, BASE_CANDLE_HEIGHT * progress);

  candle.style.height = `${currentHeight}px`;
  wick.style.bottom = `${currentHeight}px`;
  flame.style.bottom = `${currentHeight + 16}px`;

  const tilt = (1 - progress) * 4;
  candleWrap.style.transform = `rotate(${tilt}deg)`;
}

function clearTimer() {
  if (timerId) {
    clearInterval(timerId);
    timerId = null;
  }
}

function explode() {
  flame.style.opacity = "0";
  wick.style.opacity = "0";
  candle.style.opacity = "0";

  explosion.classList.remove("active");
  void explosion.offsetWidth;
  explosion.classList.add("active");

  setTimeout(() => {
    explosion.classList.remove("active");
    candle.style.opacity = "1";
    wick.style.opacity = "1";
    flame.style.opacity = "1";
    reset();
  }, 800);
}

function tick() {
  const now = Date.now();
  remainingSeconds = Math.max(0, Math.round((endTime - now) / 1000));
  updateDisplay();
  updateCandleVisual();

  if (remainingSeconds <= 0) {
    clearTimer();
    pauseResumeBtn.disabled = true;
    explode();
  }
}

function startTimer(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) {
    return;
  }

  clearTimer();

  totalSeconds = Math.round(seconds);
  remainingSeconds = totalSeconds;
  endTime = Date.now() + totalSeconds * 1000;
  isPaused = false;

  pauseResumeBtn.disabled = false;
  pauseResumeBtn.textContent = "Pause";

  updateDisplay();
  updateCandleVisual();

  timerId = setInterval(tick, 250);
}

function pauseOrResume() {
  if (!timerId && !isPaused) {
    return;
  }

  if (!isPaused) {
    isPaused = true;
    clearTimer();
    pauseResumeBtn.textContent = "Resume";
    return;
  }

  isPaused = false;
  endTime = Date.now() + remainingSeconds * 1000;
  pauseResumeBtn.textContent = "Pause";
  timerId = setInterval(tick, 250);
}

function reset() {
  clearTimer();
  totalSeconds = 0;
  remainingSeconds = 0;
  isPaused = false;
  updateDisplay();
  pauseResumeBtn.textContent = "Pause";
  pauseResumeBtn.disabled = true;
  candleWrap.style.transform = "rotate(0deg)";
  updateCandleVisual();
}

presets.forEach((button) => {
  button.addEventListener("click", () => {
    const seconds = Number(button.dataset.seconds);
    startTimer(seconds);
  });
});

customForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const minutes = Number(minutesInput.value);
  const seconds = Math.round(minutes * 60);

  if (!Number.isFinite(minutes) || minutes <= 0 || seconds <= 0) {
    minutesInput.focus();
    return;
  }

  startTimer(seconds);
});

pauseResumeBtn.addEventListener("click", pauseOrResume);
resetBtn.addEventListener("click", reset);

reset();
