const COLORS = ['green', 'red', 'yellow', 'blue'];
const pads = document.querySelectorAll('.pad');
const roundEl = document.getElementById('round');
const bestEl = document.getElementById('best');
const messageEl = document.getElementById('message');
const startBtn = document.getElementById('start');

let audioCtx = null;
const FREQ = { green: 392, red: 330, yellow: 261, blue: 220 };

function beep(color) {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.frequency.value = FREQ[color];
  gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.3);
  osc.stop(audioCtx.currentTime + 0.3);
}

let sequence = [];
let playerStep = 0;
let best = Number(localStorage.getItem('simon-best')) || 0;
let acceptingInput = false;

bestEl.textContent = best;

function flashPad(color, duration = 400) {
  return new Promise(resolve => {
    const pad = [...pads].find(p => p.dataset.color === color);
    pad.classList.add('active');
    beep(color);
    setTimeout(() => {
      pad.classList.remove('active');
      setTimeout(resolve, 150);
    }, duration);
  });
}

async function playSequence() {
  acceptingInput = false;
  for (const color of sequence) {
    await flashPad(color);
  }
  acceptingInput = true;
  playerStep = 0;
}

function nextRound() {
  sequence.push(COLORS[Math.floor(Math.random() * COLORS.length)]);
  roundEl.textContent = sequence.length;
  messageEl.textContent = '';
  setTimeout(playSequence, 500);
}

function handlePadClick(color) {
  if (!acceptingInput) return;

  beep(color);
  const pad = [...pads].find(p => p.dataset.color === color);
  pad.classList.add('active');
  setTimeout(() => pad.classList.remove('active'), 200);

  if (color === sequence[playerStep]) {
    playerStep++;
    if (playerStep === sequence.length) {
      acceptingInput = false;
      setTimeout(nextRound, 700);
    }
  } else {
    acceptingInput = false;
    messageEl.textContent = `Errou! Sequência chegou a ${sequence.length}.`;
    if (sequence.length - 1 > best) {
      best = sequence.length - 1;
      localStorage.setItem('simon-best', best);
      bestEl.textContent = best;
    }
    sequence = [];
    roundEl.textContent = 0;
  }
}

pads.forEach(pad => pad.addEventListener('click', () => handlePadClick(pad.dataset.color)));

startBtn.addEventListener('click', () => {
  sequence = [];
  messageEl.textContent = '';
  nextRound();
});
