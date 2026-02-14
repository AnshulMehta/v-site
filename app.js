// ====== Customize your messages here ======
const MESSAGES = {
  defaultName: "My Love",
  headline: (name) => `Hey ${name}… will you be my Valentine? 💘`,
  subline: () => `I made a tiny website just for you.`,
  yesConfirmTitle: () => `YAY!!! 🥰💞`,
  yesConfirmText: (name) => `Happy Valentine’s Day, Aaju! Its a date for lifetime 😄`,
  noHint: () => `Tip: try clicking “No” 😉`
};

// ====== Helpers ======
const $ = (id) => document.getElementById(id);
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

function getNameFromUrl() {
  const p = new URLSearchParams(location.search);
  const raw = p.get("name");
  if (!raw) return "";
  return raw.slice(0, 24);
}

function setUrlName(name) {
  const url = new URL(location.href);
  if (name) url.searchParams.set("name", name);
  else url.searchParams.delete("name");
  history.replaceState({}, "", url.toString());
}

// ====== Elements ======
const card = $("card");
const headline = $("headline");
const subline = $("subline");
const hint = $("hint");

const nameInput = $("nameInput");
const useNameBtn = $("useNameBtn");

const yesBtn = $("yesBtn");
const noBtn = $("noBtn");

const overlay = $("overlay");
const yayTitle = $("yayTitle");
const yayText = $("yayText");
const closeBtn = $("closeBtn");
const shareBtn = $("shareBtn");

const musicBtn = $("musicBtn");
const bgMusic = $("bgMusic");

const copyLinkBtn = $("copyLinkBtn");

// ====== State ======
let noCount = 0;
let yesScale = 1;
let musicOn = false;

function currentName() {
  const v = (nameInput.value || "").trim();
  return v || getNameFromUrl() || MESSAGES.defaultName;
}

function renderText() {
  const name = currentName();
  headline.textContent = MESSAGES.headline(name);
  subline.textContent = MESSAGES.subline();
  hint.textContent = MESSAGES.noHint();
}

function showOverlay() {
  const name = currentName();
  yayTitle.textContent = MESSAGES.yesConfirmTitle();
  yayText.textContent = MESSAGES.yesConfirmText(name);
  overlay.setAttribute("aria-hidden", "false");
}

function hideOverlay() {
  overlay.setAttribute("aria-hidden", "true");
}

// ====== Button dodge logic ======
function dodgeNoButton() {
  noCount += 1;

  // grow YES button a bit each dodge
  yesScale = clamp(yesScale + 0.12, 1, 2.4);
  yesBtn.style.transform = `scale(${yesScale})`;

  // update "No" text as it gets funnier
  const labels = ["No 🙈", "Nope 😅", "Not a chance 🏃", "Stop trying 😳", "Okay fine… 😂"];
  noBtn.textContent = labels[Math.min(noCount, labels.length - 1)];

  const cardRect = card.getBoundingClientRect();
  const btnRect = noBtn.getBoundingClientRect();

  const padding = 10;
  const maxX = cardRect.width - btnRect.width - padding * 2;
  const maxY = cardRect.height - btnRect.height - padding * 2;

  const x = padding + Math.random() * Math.max(1, maxX);
  const y = padding + Math.random() * Math.max(1, maxY);

  noBtn.style.position = "absolute";
  noBtn.style.left = `${x}px`;
  noBtn.style.top = `${y}px`;

  // tiny heart burst
  heartBurst(10, cardRect.left + x + btnRect.width / 2, cardRect.top + y);
}

// ====== Hearts & confetti ======
function spawnHeart(x, y) {
  const el = document.createElement("div");
  el.className = "heart";
  el.textContent = "💗";
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  el.style.animationDuration = `${0.9 + Math.random() * 1.2}s`;
  el.style.transform = `translateY(0px) scale(${0.8 + Math.random() * 0.8})`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2200);
}

function heartBurst(count, x, y) {
  for (let i = 0; i < count; i++) {
    const dx = (Math.random() - 0.5) * 60;
    const dy = (Math.random() - 0.5) * 30;
    spawnHeart(x + dx, y + dy);
  }
}

function confetti(count) {
  for (let i = 0; i < count; i++) {
    const c = document.createElement("div");
    c.className = "confetti";
    c.style.left = `${Math.random() * 100}vw`;
    c.style.animationDuration = `${2 + Math.random() * 2.8}s`;
    c.style.transform = `rotate(${Math.random() * 360}deg)`;
    c.style.background = `hsl(${Math.random() * 360}, 90%, 65%)`;
    document.body.appendChild(c);
    setTimeout(() => c.remove(), 6500);
  }
}

// Hearts on cursor / touch (subtle)
let lastHeart = 0;
function trailHearts(x, y) {
  const now = Date.now();
  if (now - lastHeart < 60) return;
  lastHeart = now;
  spawnHeart(x, y);
}

// ====== Music ======
async function toggleMusic() {
  musicOn = !musicOn;
  musicBtn.setAttribute("aria-pressed", String(musicOn));
  musicBtn.textContent = musicOn ? "🔊 Music: On" : "🔈 Music: Off";

  try {
    if (musicOn) {
      // Autoplay restrictions mean this must happen on user gesture (button click) — which it is.
      await bgMusic.play();
    } else {
      bgMusic.pause();
    }
  } catch {
    // If you didn't include assets/song.mp3, ignore.
  }
}

// ====== Share link ======
async function copyShareLink() {
  const name = currentName();
  setUrlName(name);
  const url = location.href;

  try {
    await navigator.clipboard.writeText(url);
    copyLinkBtn.textContent = "✅ Link copied!";
    setTimeout(() => (copyLinkBtn.textContent = "🔗 Copy link"), 1400);
  } catch {
    // fallback
    prompt("Copy this link:", url);
  }
}

function openShare() {
  const name = currentName();
  const text = `Open this 💘\n\n${location.href}`;
  const wa = `https://wa.me/?text=${encodeURIComponent(text)}`;
  window.open(wa, "_blank", "noopener,noreferrer");
}

// ====== Wire up ======
function init() {
  // preload name from URL
  const urlName = getNameFromUrl();
  if (urlName) nameInput.value = urlName;

  renderText();

  useNameBtn.addEventListener("click", () => {
    const n = currentName();
    nameInput.value = n;
    setUrlName(n);
    renderText();
  });

  nameInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") useNameBtn.click();
  });

  // No dodges: hover on desktop, touch on mobile
  noBtn.addEventListener("mouseenter", dodgeNoButton);
  noBtn.addEventListener(
    "touchstart",
    (e) => { e.preventDefault(); dodgeNoButton(); },
    { passive: false }
  );
  noBtn.addEventListener("click", (e) => { e.preventDefault(); dodgeNoButton(); });

  // Yes triggers celebration
  yesBtn.addEventListener("click", () => {
    showOverlay();
    confetti(160);
    heartBurst(18, window.innerWidth / 2, window.innerHeight / 2);
  });

  closeBtn.addEventListener("click", hideOverlay);
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) hideOverlay();
  });

  shareBtn.addEventListener("click", openShare);

  musicBtn.addEventListener("click", toggleMusic);
  copyLinkBtn.addEventListener("click", copyShareLink);

  // heart trail
  window.addEventListener("mousemove", (e) => trailHearts(e.clientX, e.clientY));
  window.addEventListener("touchmove", (e) => {
    if (!e.touches?.length) return;
    const t = e.touches[0];
    trailHearts(t.clientX, t.clientY);
  }, { passive: true });
}

init();
