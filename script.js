"use strict";

const PASSWORD = "Nour@2027Love";
const LETTER = `إلى نور.. ❤️

مع بداية سنة جديدة، حبيت أعملك حاجة مختلفة وأقولك كلام يمكن مش بعرف أقوله كل يوم.

يا نور، وجودك في حياتي حاجة جميلة، وابتسامتك من الحاجات اللي بتخلي اليوم أحلى.

مش عارف السنة الجديدة هتكون عاملة إزاي، لكن أتمنى تكون مليانة فرحة ونجاح وذكريات حلوة لينا.

نفسي أشوفك دايمًا مبسوطة، وأكون سبب في ضحكة حلوة على وشك.

كل سنة وإنتِ بخير، وكل سنة وإنتِ أقرب لأحلامك.

بحبك يا نور ❤️`;

const $ = (id) => document.getElementById(id);
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ========== محرك المؤثرات ========== */
const canvas = $("fx");
const ctx = canvas.getContext("2d");
const COLORS = ["#ff4f9a", "#9b5cff", "#ffd27a", "#ffffff"];
let W, H, parts = [], stars = [];
let fireworksOn = false, lastRocket = 0, lastTime = 0;

const rand = (a, b) => a + Math.random() * (b - a);
const pick = () => COLORS[Math.floor(Math.random() * COLORS.length)];

function resize() {
  const ratio = Math.min(devicePixelRatio || 1, 1.5);
  W = innerWidth;
  H = innerHeight;
  canvas.width = W * ratio;
  canvas.height = H * ratio;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  stars = Array.from({ length: W < 600 ? 45 : 90 }, (_, i) => ({
    x: rand(0, W), y: rand(0, H), size: rand(.6, 2),
    speed: rand(.1, .5), heart: i % 7 === 0, color: pick()
  }));
}

function heart(x, y, s) {
  ctx.beginPath();
  ctx.moveTo(x, y + s);
  ctx.bezierCurveTo(x - s * 2, y - s * .3, x - s * .6, y - s * 1.6, x, y - s * .5);
  ctx.bezierCurveTo(x + s * .6, y - s * 1.6, x + s * 2, y - s * .3, x, y + s);
  ctx.fill();
}

function burst(x, y, count = 60, shapes = ["heart", "dot"], power = 7) {
  if (reduced) count = Math.min(count, 15);
  const color = pick();
  for (let i = 0; i < count && parts.length < 450; i++) {
    const angle = rand(0, Math.PI * 2);
    const v = rand(1, power);
    parts.push({
      x, y, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v,
      life: rand(60, 120), size: rand(2, 6), gravity: .08,
      shape: shapes[i % shapes.length],
      color: shapes.length === 1 ? color : pick()
    });
  }
}

function confetti() {
  for (let i = 0; i < (reduced ? 20 : 160) && parts.length < 450; i++) {
    parts.push({
      x: rand(0, W), y: rand(-H * .5, 0), vx: rand(-1, 1), vy: rand(2, 5),
      life: rand(150, 250), size: rand(4, 8), gravity: .02,
      shape: "paper", color: pick()
    });
  }
}

function animate(time) {
  requestAnimationFrame(animate);
  if (time - lastTime < 30) return; // حوالي 30 إطار للأجهزة الضعيفة
  lastTime = time;
  ctx.clearRect(0, 0, W, H);

  ctx.globalAlpha = .55;
  for (const s of stars) {
    ctx.fillStyle = s.color;
    if (!reduced) s.y -= s.speed;
    if (s.y < -10) { s.y = H + 10; s.x = rand(0, W); }
    if (s.heart) heart(s.x, s.y, s.size * 3);
    else ctx.fillRect(s.x, s.y, s.size, s.size);
  }

  if (fireworksOn && !reduced && time - lastRocket > 900) {
    lastRocket = time;
    burst(rand(W * .1, W * .9), rand(H * .1, H * .5), 45, ["dot"], 6);
  }

  parts = parts.filter((p) => p.life > 0 && p.y < H + 20);
  for (const p of parts) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += p.gravity;
    p.vx *= .98;
    p.life--;
    ctx.globalAlpha = Math.min(1, p.life / 40);
    ctx.fillStyle = p.color;
    if (p.shape === "heart") heart(p.x, p.y, p.size);
    else if (p.shape === "paper") ctx.fillRect(p.x, p.y, p.size, p.size * Math.abs(Math.sin(p.life / 6)) + 1);
    else {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size / 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

/* ========== شاشة القفل ========== */
let unlocked = false;

$("form").addEventListener("submit", (e) => {
  e.preventDefault();
  if (unlocked) return;
  if ($("pass").value.trim() !== PASSWORD) {
    $("error").textContent = "مش ده السر يا نور، حاولي تاني ❤️";
    $("form").classList.remove("shake");
    void $("form").offsetWidth; // إعادة تشغيل الاهتزاز
    $("form").classList.add("shake");
    return;
  }
  unlocked = true;
  $("error").textContent = "";
  $("pass").blur();
  $("lockIcon").textContent = "🔓";
  burst(W / 2, H / 2, 180, ["heart", "dot"], 12);
  setTimeout(() => $("lock").classList.add("leaving"), 700);
  setTimeout(() => {
    $("lock").hidden = true;
    $("site").hidden = false;
    document.body.classList.remove("locked");
    scrollTo({ top: 0, behavior: "instant" });
    typeName();
    observe();
  }, 1700);
});

$("peek").addEventListener("click", () => {
  const show = $("pass").type === "password";
  $("pass").type = show ? "text" : "password";
  $("peek").textContent = show ? "إخفاء كلمة المرور" : "إظهار كلمة المرور";
});

/* ========== تأثير الكتابة ========== */
let nameTimer, letterTimer, letterStarted = false;

function type(element, text, speed) {
  const chars = Array.from(text);
  let i = 0;
  element.textContent = "";
  const timer = setInterval(() => {
    element.textContent += chars[i++];
    if (i >= chars.length) clearInterval(timer);
  }, speed);
  return timer;
}

function typeName() {
  clearInterval(nameTimer);
  nameTimer = type($("heroName"), "NOUR", 400);
}

$("skip").addEventListener("click", () => {
  letterStarted = true;
  clearInterval(letterTimer);
  $("letter").textContent = LETTER;
});

/* ========== الظهور عند التمرير ========== */
let observing = false;

function observe() {
  if (observing) return;
  observing = true;

  new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting && !letterStarted) {
      letterStarted = true;
      letterTimer = type($("letter"), LETTER, 45);
    }
  }, { threshold: .35 }).observe($("letterSec"));

  new IntersectionObserver((entries) => {
    fireworksOn = entries[0].isIntersecting;
  }, { threshold: .4 }).observe($("year"));

  const reveal = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("show");
    });
  }, { threshold: .2 });

  document.querySelectorAll(".card, .letter, .final").forEach((el) => {
    el.classList.add("reveal");
    reveal.observe(el);
  });
}

/* ========== الأزرار ========== */
$("start").addEventListener("click", () => $("letterSec").scrollIntoView({ behavior: "smooth" }));

$("party").addEventListener("click", () => {
  confetti();
  burst(W * .25, H * .35, 60);
  burst(W * .75, H * .35, 60);
});

$("gift").addEventListener("click", () => {
  const box = $("gift").getBoundingClientRect();
  burst(box.left + box.width / 2, box.top + box.height / 3, 130, ["heart", "dot", "heart"], 10);
  $("gift").classList.add("open");
  $("giftMsg").hidden = false;
  $("hint").textContent = "دي ليكي إنتِ ❤️";
});

document.querySelectorAll(".card").forEach((card) => {
  card.addEventListener("click", (e) => {
    card.classList.add("loved");
    const box = card.getBoundingClientRect();
    burst(e.clientX || box.left + box.width / 2, e.clientY || box.top + box.height / 2, 25, ["heart"], 5);
  });
});

$("again").addEventListener("click", () => {
  clearInterval(letterTimer);
  letterStarted = false;
  $("letter").textContent = "";
  $("gift").classList.remove("open");
  $("giftMsg").hidden = true;
  $("hint").textContent = "دوسي على الصندوق 🎁";
  document.querySelectorAll(".card").forEach((c) => c.classList.remove("loved"));
  scrollTo({ top: 0, behavior: "smooth" });
  typeName();
});

addEventListener("resize", resize);
resize();
requestAnimationFrame(animate);
