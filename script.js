const card = document.querySelector(".birthday-card");
const envelope = document.querySelector("#openEnvelope");
const typedMessage = document.querySelector("#typedMessage");
const hint = document.querySelector("#hint");
const replayButton = document.querySelector("#replayButton");
const musicButton = document.querySelector("#musicButton");
const canvas = document.querySelector("#confettiCanvas");
const fireworkLayer = document.querySelector("#fireworkLayer");
const smilePop = document.querySelector("#smilePop");
const ctx = canvas.getContext("2d");

const message =
  "Happy birthday, Princess Revi. I am sorry this little gift arrived late, but my wish for you is still full and sincere. You deserve a day as sweet, bright, and beautiful as the way you make my world feel.";

const colors = ["#ef7f78", "#ffba8a", "#b9e7d9", "#b9dff4", "#d9c7ff", "#8c63d8", "#f7d36b", "#ffffff"];
const particles = [];
let isOpen = false;
let typingTimer;
let audioContext;
let masterGain;
let melodyTimer;
let musicPlaying = false;
let noteIndex = 0;
let customAudio;
let smileTimer;
let celebrationLoop;

function resizeCanvas() {
  canvas.width = window.innerWidth * window.devicePixelRatio;
  canvas.height = window.innerHeight * window.devicePixelRatio;
  ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
}

function createParticle(x, y, burst = false) {
  const angle = Math.random() * Math.PI * 2;
  const speed = burst ? 2.4 + Math.random() * 5.2 : 0.3 + Math.random() * 1.2;

  particles.push({
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed - (burst ? 2 : 0),
    size: burst ? 5 + Math.random() * 8 : 3 + Math.random() * 4,
    rotation: Math.random() * Math.PI,
    spin: (Math.random() - 0.5) * 0.18,
    color: colors[Math.floor(Math.random() * colors.length)],
    life: burst ? 120 + Math.random() * 70 : 220 + Math.random() * 120,
    shape: Math.random() > 0.48 ? "circle" : "rect",
  });
}

function confettiBurst() {
  const rect = envelope.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;

  for (let i = 0; i < 130; i += 1) {
    createParticle(x, y, true);
  }
}

function fireworkBurst(x, y) {
  for (let i = 0; i < 72; i += 1) {
    const angle = (Math.PI * 2 * i) / 72;
    const speed = 2.6 + Math.random() * 4.2;

    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: 3 + Math.random() * 5,
      rotation: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.24,
      color: colors[Math.floor(Math.random() * colors.length)],
      life: 78 + Math.random() * 42,
      shape: Math.random() > 0.3 ? "circle" : "rect",
    });
  }
}

function visualFirework(x, y, delay = 0) {
  setTimeout(() => {
    const firework = document.createElement("span");
    const color = colors[Math.floor(Math.random() * colors.length)];
    firework.className = "firework";
    firework.style.left = `${x}px`;
    firework.style.top = `${y}px`;
    firework.style.setProperty("--firework-color", color);

    for (let i = 0; i < 18; i += 1) {
      const spark = document.createElement("i");
      spark.style.setProperty("--angle", `${(360 / 18) * i}deg`);
      spark.style.setProperty("--distance", `${78 + Math.random() * 62}px`);
      firework.appendChild(spark);
    }

    fireworkLayer.appendChild(firework);
    setTimeout(() => firework.remove(), 1600);
  }, delay);
}

function celebrationBooms() {
  const points = [
    [window.innerWidth * 0.24, window.innerHeight * 0.28],
    [window.innerWidth * 0.74, window.innerHeight * 0.3],
    [window.innerWidth * 0.52, window.innerHeight * 0.17],
    [window.innerWidth * 0.32, window.innerHeight * 0.52],
    [window.innerWidth * 0.68, window.innerHeight * 0.55],
  ];

  points.forEach(([x, y], index) => {
    const delay = index * 260;
    setTimeout(() => fireworkBurst(x, y), delay);
    visualFirework(x, y, delay);
  });
}

function startCelebrationLoop() {
  clearInterval(celebrationLoop);
  celebrationBooms();
  celebrationLoop = setInterval(celebrationBooms, 3200);
}

function ambientParticles() {
  if (Math.random() > 0.82) {
    createParticle(Math.random() * window.innerWidth, window.innerHeight + 20, false);
  }
}

function drawParticles() {
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  ambientParticles();

  for (let i = particles.length - 1; i >= 0; i -= 1) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.035;
    p.vx *= 0.994;
    p.rotation += p.spin;
    p.life -= 1;

    ctx.save();
    ctx.globalAlpha = Math.max(p.life / 160, 0);
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rotation);
    ctx.fillStyle = p.color;

    if (p.shape === "circle") {
      ctx.beginPath();
      ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.7);
    }

    ctx.restore();

    if (p.life <= 0 || p.y > window.innerHeight + 80) {
      particles.splice(i, 1);
    }
  }

  requestAnimationFrame(drawParticles);
}

function typeMessage() {
  clearInterval(typingTimer);
  typedMessage.textContent = "";
  let index = 0;

  typingTimer = setInterval(() => {
    typedMessage.textContent = message.slice(0, index);
    index += 1;

    if (index > message.length) {
      clearInterval(typingTimer);
      hint.textContent = "For Princess Revi, with love and a late but sincere birthday wish.";
    }
  }, 42);
}

function setupAudio() {
  if (audioContext) return;

  audioContext = new (window.AudioContext || window.webkitAudioContext)();
  masterGain = audioContext.createGain();
  masterGain.gain.value = 0.0001;
  masterGain.connect(audioContext.destination);
}

function setupCustomAudio() {
  if (customAudio) return customAudio;

  customAudio = new Audio("birthday-music.mp3");
  customAudio.loop = true;
  customAudio.volume = 0.58;
  customAudio.addEventListener("error", () => {
    customAudio = null;
  });

  return customAudio;
}

function playNote(frequency, start, duration, type = "sine", volume = 0.08) {
  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();

  osc.type = type;
  osc.frequency.value = frequency;
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(start);
  osc.stop(start + duration + 0.04);
}

function startMusic() {
  const uploadedSong = setupCustomAudio();
  if (uploadedSong) {
    uploadedSong.currentTime = 0;
    uploadedSong.play().then(() => {
      musicPlaying = true;
      musicButton.setAttribute("aria-pressed", "true");
      musicButton.textContent = "Pause";
    }).catch(() => {
      customAudio = null;
      startGeneratedMusic();
    });
    return;
  }

  startGeneratedMusic();
}

function startGeneratedMusic() {
  setupAudio();
  audioContext.resume();
  musicPlaying = true;
  musicButton.setAttribute("aria-pressed", "true");
  musicButton.textContent = "Pause";
  masterGain.gain.cancelScheduledValues(audioContext.currentTime);
  masterGain.gain.exponentialRampToValueAtTime(0.85, audioContext.currentTime + 0.45);

  const melody = [
    392, 392, 440, 392, 523.25, 493.88,
    392, 392, 440, 392, 587.33, 523.25,
    392, 392, 783.99, 659.25, 523.25, 493.88, 440,
    698.46, 698.46, 659.25, 523.25, 587.33, 523.25,
  ];
  const bass = [196, 246.94, 261.63, 220];
  clearInterval(melodyTimer);

  melodyTimer = setInterval(() => {
    const now = audioContext.currentTime;
    const note = melody[noteIndex % melody.length];
    playNote(note, now, 0.28, "triangle", 0.07);
    playNote(note * 2, now + 0.03, 0.18, "sine", 0.025);
    if (noteIndex % 6 === 0) playNote(bass[Math.floor(noteIndex / 6) % bass.length], now, 0.72, "sine", 0.045);
    noteIndex += 1;
  }, 360);
}

function stopMusic() {
  if (customAudio) {
    customAudio.pause();
    musicPlaying = false;
    musicButton.setAttribute("aria-pressed", "false");
    musicButton.textContent = "Music";
  }

  if (!audioContext || !masterGain) return;
  musicPlaying = false;
  musicButton.setAttribute("aria-pressed", "false");
  musicButton.textContent = "Music";
  masterGain.gain.cancelScheduledValues(audioContext.currentTime);
  masterGain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.35);
  clearInterval(melodyTimer);
}

function openCard() {
  if (isOpen) return;
  clearTimeout(smileTimer);
  smilePop.classList.remove("show");
  isOpen = true;
  envelope.classList.add("open");
  card.classList.add("is-open");
  envelope.setAttribute("aria-label", "Close birthday envelope");
  hint.textContent = "Opening your birthday note...";
  confettiBurst();
  startCelebrationLoop();
  startMusic();
  setTimeout(typeMessage, 580);
}

function closeCard() {
  if (!isOpen) return;
  clearInterval(typingTimer);
  envelope.classList.remove("open");
  card.classList.remove("is-open");
  envelope.setAttribute("aria-label", "Open birthday envelope");
  typedMessage.textContent = "";
  hint.textContent = "Tap the envelope to open Princess Revi's birthday note";
  isOpen = false;
  showSmile();
}

function showSmile() {
  smilePop.classList.remove("show");
  void smilePop.offsetWidth;
  smilePop.classList.add("show");
  clearTimeout(smileTimer);
  smileTimer = setTimeout(() => smilePop.classList.remove("show"), 1800);
}

function toggleCard() {
  if (isOpen) {
    closeCard();
  } else {
    openCard();
  }
}

function createSparkle(x, y) {
  const sparkle = document.createElement("span");
  sparkle.className = "sparkle";
  sparkle.style.left = `${x}px`;
  sparkle.style.top = `${y}px`;
  sparkle.style.setProperty("--sparkle-x", `${(Math.random() - 0.5) * 70}px`);
  sparkle.style.setProperty("--sparkle-y", `${-25 - Math.random() * 55}px`);
  sparkle.style.setProperty("--sparkle-color", colors[Math.floor(Math.random() * colors.length)]);
  document.body.appendChild(sparkle);
  setTimeout(() => sparkle.remove(), 800);
}

envelope.addEventListener("click", toggleCard);
replayButton.addEventListener("click", closeCard);
musicButton.addEventListener("click", () => {
  if (musicPlaying) {
    stopMusic();
  } else {
    startMusic();
  }
});

window.addEventListener("pointermove", (event) => {
  if (Math.random() > 0.78) {
    createSparkle(event.clientX, event.clientY);
  }
});

window.addEventListener("click", (event) => {
  if (!event.target.closest(".mini-button")) {
    createSparkle(event.clientX, event.clientY);
  }
});

window.addEventListener("resize", resizeCanvas);

resizeCanvas();
drawParticles();
