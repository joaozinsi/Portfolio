const canvas = document.getElementById("motionCanvas");
const motionToggle = document.getElementById("motionToggle");
const hero = document.querySelector(".hero");
const cursorGlow = document.querySelector(".cursor-glow");
const ctx = canvas.getContext("2d", { alpha: false });

let width = 0;
let height = 0;
let pixelRatio = 1;
let startedAt = performance.now();
let animationFrameId = 0;
let motionPaused = false;
let cursorFrameId = 0;
let cursorX = 0;
let cursorY = 0;

const palette = {
  black: "#050509",
  night: "#10091f",
  violet: "#8b5cf6",
  purple: "#b56cff",
  lilac: "#e4c7ff",
  orchid: "#f06cff",
};

function resizeCanvas() {
  const rect = canvas.getBoundingClientRect();
  pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  width = Math.max(1, Math.floor(rect.width));
  height = Math.max(1, Math.floor(rect.height));
  canvas.width = Math.floor(width * pixelRatio);
  canvas.height = Math.floor(height * pixelRatio);
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
}

function updateMotionControl() {
  motionToggle.setAttribute("aria-pressed", String(motionPaused));
  motionToggle.setAttribute("aria-label", motionPaused ? "Reproduzir motion" : "Pausar motion");
  motionToggle.setAttribute("title", motionPaused ? "Reproduzir motion" : "Pausar motion");
  motionToggle.classList.toggle("is-paused", motionPaused);
}

function queueFrame() {
  if (!animationFrameId && !motionPaused) {
    animationFrameId = requestAnimationFrame((now) => {
      animationFrameId = 0;
      drawFrame(now);
    });
  }
}

function setMotionPaused(paused) {
  motionPaused = paused;
  updateMotionControl();

  if (motionPaused) {
    if (animationFrameId) {
      cancelAnimationFrame(animationFrameId);
      animationFrameId = 0;
    }

    drawFrame(performance.now());
    return;
  }

  startedAt = performance.now();
  queueFrame();
}

function roundedRect(x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawFrame(now) {
  const t = (now - startedAt) / 1000;
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, palette.black);
  gradient.addColorStop(0.46, palette.night);
  gradient.addColorStop(1, "#06040b");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  drawGlow(width * 0.78, height * 0.2, width * 0.44, palette.purple, t, 0, 0.46);
  drawGlow(width * 0.2, height * 0.72, width * 0.52, palette.violet, t, 1.8, 0.38);
  drawGlow(width * 0.54, height * 0.48, width * 0.36, palette.orchid, t, 3.2, 0.22);
  drawGlassRibbon(t);
  drawInterfaceLines(t);
  drawFloatingWindows(t);
  drawDataRibbon(t);

  queueFrame();
}

function drawGlow(x, y, radius, color, t, offset, strength) {
  const wobbleX = Math.sin(t * 0.55 + offset) * radius * 0.11;
  const wobbleY = Math.cos(t * 0.46 + offset) * radius * 0.09;
  const glow = ctx.createRadialGradient(x + wobbleX, y + wobbleY, 0, x, y, radius);
  const alpha = Math.round(255 * strength).toString(16).padStart(2, "0");
  glow.addColorStop(0, `${color}${alpha}`);
  glow.addColorStop(0.44, `${color}2a`);
  glow.addColorStop(1, `${color}00`);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);
}

function drawGlassRibbon(t) {
  ctx.save();
  ctx.translate(width * 0.56, height * 0.52);
  ctx.rotate(Math.sin(t * 0.25) * 0.035 - 0.1);
  const ribbon = ctx.createLinearGradient(-width * 0.42, 0, width * 0.42, 0);
  ribbon.addColorStop(0, "rgba(255,255,255,0)");
  ribbon.addColorStop(0.36, "rgba(228,199,255,0.08)");
  ribbon.addColorStop(0.52, "rgba(181,108,255,0.2)");
  ribbon.addColorStop(0.74, "rgba(255,255,255,0.08)");
  ribbon.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = ribbon;
  roundedRect(-width * 0.5, -height * 0.18, width, height * 0.36, 40);
  ctx.fill();
  ctx.restore();
}

function drawInterfaceLines(t) {
  ctx.save();
  ctx.globalAlpha = 0.28;
  ctx.strokeStyle = "rgba(228,199,255,0.22)";
  ctx.lineWidth = 1;

  const gap = 74;
  const shift = (t * 24) % gap;
  for (let x = -gap + shift; x < width + gap; x += gap) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + height * 0.42, height);
    ctx.stroke();
  }

  ctx.globalAlpha = 0.18;
  for (let y = 0; y < height; y += gap) {
    ctx.beginPath();
    ctx.moveTo(0, y + Math.sin(t + y * 0.01) * 4);
    ctx.lineTo(width, y + Math.cos(t + y * 0.012) * 4);
    ctx.stroke();
  }

  ctx.restore();
}

function drawFloatingWindows(t) {
  const panels = [
    { x: 0.58, y: 0.18, w: 0.3, h: 0.16, c: palette.lilac, speed: 0.62 },
    { x: 0.72, y: 0.5, w: 0.23, h: 0.21, c: palette.purple, speed: 0.48 },
    { x: 0.36, y: 0.64, w: 0.19, h: 0.15, c: palette.orchid, speed: 0.7 },
  ];

  panels.forEach((panel, index) => {
    const x = width * panel.x + Math.sin(t * panel.speed + index) * 30;
    const y = height * panel.y + Math.cos(t * panel.speed + index) * 24;
    const w = width * panel.w;
    const h = height * panel.h;

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.sin(t * 0.24 + index) * 0.036);
    roundedRect(-w / 2, -h / 2, w, h, 18);
    ctx.fillStyle = "rgba(255,255,255,0.075)";
    ctx.fill();
    ctx.strokeStyle = "rgba(228,199,255,0.24)";
    ctx.stroke();

    roundedRect(-w / 2 + 1, -h / 2 + 1, w - 2, h - 2, 18);
    ctx.strokeStyle = "rgba(255,255,255,0.1)";
    ctx.stroke();

    ctx.fillStyle = panel.c;
    ctx.globalAlpha = 0.86;
    ctx.fillRect(-w / 2 + 20, -h / 2 + 22, w * 0.26, 6);
    ctx.globalAlpha = 0.42;
    ctx.fillStyle = palette.lilac;
    ctx.fillRect(-w / 2 + 20, -h / 2 + 44, w * 0.7, 5);
    ctx.fillRect(-w / 2 + 20, -h / 2 + 62, w * 0.52, 5);
    ctx.globalAlpha = 0.22;
    ctx.fillRect(-w / 2 + 20, h / 2 - 30, w - 40, 1);
    ctx.restore();
  });
}

function drawDataRibbon(t) {
  ctx.save();
  ctx.translate(width * 0.62, height * 0.77);
  ctx.rotate(-0.12);
  ctx.font = "800 14px Inter, system-ui, sans-serif";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "rgba(228,199,255,0.22)";

  const labels = ["UX", "REACT", "MOTION", "GLASS", "DESIGN", "A11Y"];
  const spacing = 118;
  const flowWidth = width + 900;
  const offset = (t * 28) % flowWidth;
  const count = Math.ceil(flowWidth / spacing) + 1;

  for (let i = -4; i < count; i += 1) {
    const label = labels[(i + labels.length) % labels.length];
    const x = ((i * spacing - offset + flowWidth) % flowWidth) - 450;
    ctx.fillText(label, x, Math.sin(t + i) * 14);
  }

  ctx.restore();
}

motionToggle.addEventListener("click", () => {
  setMotionPaused(!motionPaused);
});

function setHeroParallax(event) {
  const rect = hero.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width - 0.5;
  const y = (event.clientY - rect.top) / rect.height - 0.5;

  hero.style.setProperty("--wash-x", `${-x * 12}px`);
  hero.style.setProperty("--wash-y", `${-y * 12}px`);
  hero.style.setProperty("--canvas-x", `${-x * 16}px`);
  hero.style.setProperty("--canvas-y", `${-y * 16}px`);
  hero.style.setProperty("--texture-x", `${x * 18}px`);
  hero.style.setProperty("--texture-y", `${y * 18}px`);
  hero.style.setProperty("--content-x", `${x * 10}px`);
  hero.style.setProperty("--content-y", `${y * 10}px`);
  hero.style.setProperty("--panel-x", `${-x * 16}px`);
  hero.style.setProperty("--panel-y", `${-y * 16}px`);
}

function resetHeroParallax() {
  [
    "--wash-x",
    "--wash-y",
    "--canvas-x",
    "--canvas-y",
    "--texture-x",
    "--texture-y",
    "--content-x",
    "--content-y",
    "--panel-x",
    "--panel-y",
  ].forEach((property) => hero.style.setProperty(property, "0px"));
}

function moveCursorGlow() {
  cursorFrameId = 0;
  cursorGlow.style.left = `${cursorX}px`;
  cursorGlow.style.top = `${cursorY}px`;
}

function revealOnScroll() {
  const revealTargets = [
    ".intro-grid",
    ".work-section .section-heading",
    ".project-card",
    ".process-section .section-heading",
    ".capability-grid",
    ".contact-panel",
  ];
  const targets = document.querySelectorAll(revealTargets.join(","));

  targets.forEach((target, index) => {
    target.dataset.reveal = "";
    target.style.setProperty("--reveal-delay", `${(index % 3) * 100}ms`);
  });

  if (!("IntersectionObserver" in window)) {
    targets.forEach((target) => target.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.16 },
  );

  targets.forEach((target) => observer.observe(target));
}

document.body.classList.add("motion-enabled");

if (window.matchMedia("(pointer: fine)").matches) {
  hero.addEventListener("pointermove", setHeroParallax);
  hero.addEventListener("pointerleave", resetHeroParallax);

  document.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "mouse") {
      return;
    }

    document.body.classList.add("has-fine-pointer");
    cursorX = event.clientX;
    cursorY = event.clientY;

    if (!cursorFrameId) {
      cursorFrameId = requestAnimationFrame(moveCursorGlow);
    }
  });

  document.querySelectorAll(".project-card").forEach((card) => {
    card.addEventListener("pointerenter", () => document.body.classList.add("has-card-hover"));
    card.addEventListener("pointerleave", () => document.body.classList.remove("has-card-hover"));
  });
}

revealOnScroll();
window.requestAnimationFrame(() => document.body.classList.add("is-loaded"));

window.addEventListener("resize", () => {
  resizeCanvas();
  drawFrame(performance.now());
});

resizeCanvas();
updateMotionControl();
drawFrame(performance.now());
