/* The phrasebook: a small Three.js ring of real, useful English phrases.
   Loaded on demand by main.js. If WebGL is unavailable, initPhrasebook rejects
   and the static phrase card in the HTML stays exactly as it is.

   Production bundle: phrase-carousel.bundle.js (imported by main.js).
   Rebuild from this folder with:
     npx --yes esbuild@0.28.2 phrase-carousel.js --bundle --format=esm --minify --legal-comments=eof --outfile=phrase-carousel.bundle.js
   The source stays readable; Three.js lives locally under assets/vendor/three/
   with its upstream MIT license. There is no runtime CDN request. */
import * as THREE from "./assets/vendor/three/three.module.js";

const PHRASES = [
  { text: "Let me put that another way.", category: "Clarifying" },
  { text: "Could you walk me through that?", category: "Asking for detail" },
  { text: "That’s a fair point.", category: "Agreeing" },
  { text: "I see it a little differently.", category: "Disagreeing politely" },
  { text: "I’m not sure yet. Let me check.", category: "Buying a little time" },
  { text: "What would you suggest?", category: "Asking for advice" },
  { text: "Where should I start?", category: "Taking the first step" },
  { text: "Let’s make sure we’re on the same page.", category: "Checking we agree" },
  { text: "I’d like to add one thing.", category: "Joining in" },
  { text: "Can I jump in here?", category: "Entering the conversation" },
  { text: "I’m not feeling confident about that yet.", category: "Being honest" },
  { text: "Thanks for hearing me out.", category: "Closing warmly" }
];

const CARD_W = 2.75;
const CARD_H = 1.72;
const RADIUS = 3.5;
const FOV = 32;
const DRAG_SPEED = 0.0032;

function wrapLines(ctx, text, maxWidth) {
  const words = text.split(/\s+/);
  const lines = [];
  let line = "";
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(candidate).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function roundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawCard({ text, category }) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext("2d");

  // Crisp white card with rounded corners and a transparent surround.
  ctx.save();
  roundedRect(ctx, 6, 6, 1012, 628, 38);
  ctx.clip();
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, 1024, 640);
  ctx.restore();

  roundedRect(ctx, 6, 6, 1012, 628, 38);
  ctx.lineWidth = 3;
  ctx.strokeStyle = "rgba(26, 26, 26, 0.16)";
  ctx.stroke();

  // A safety-orange rule and an accessible burnt-orange category label.
  ctx.fillStyle = "#F55B00";
  ctx.fillRect(68, 72, 42, 5);
  ctx.fillStyle = "#B64500";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.font = '650 26px "Instrument Sans", Arial, sans-serif';
  if ("letterSpacing" in ctx) ctx.letterSpacing = "2.2px";
  ctx.fillText(category.toUpperCase(), 68, 118);
  if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";

  // Set the phrase as large as comfortably possible in three lines or fewer.
  const maxWidth = 886;
  let size = 102;
  let lines = [];
  for (; size >= 66; size -= 2) {
    ctx.font = `500 ${size}px "Bodoni Moda", Georgia, serif`;
    lines = wrapLines(ctx, text, maxWidth);
    if (lines.length <= 3 && lines.every((line) => ctx.measureText(line).width <= maxWidth)) break;
  }
  const lineHeight = size * 1.065;
  const blockHeight = (lines.length - 1) * lineHeight;
  ctx.fillStyle = "#1A1A1A";
  ctx.font = `500 ${size}px "Bodoni Moda", Georgia, serif`;
  ctx.textBaseline = "middle";
  let y = 346 - blockHeight / 2;
  for (const line of lines) {
    ctx.fillText(line, 66, y);
    y += lineHeight;
  }

  // The card's small footer and a familiar dot mark to make it feel collected.
  ctx.fillStyle = "#666666";
  ctx.font = '500 26px "Instrument Sans", Arial, sans-serif';
  ctx.fillText("Say it out loud.", 68, 586);
  ctx.fillStyle = "#F55B00";
  ctx.beginPath();
  ctx.arc(954, 584, 9, 0, Math.PI * 2);
  ctx.fill();

  return canvas;
}

function cardTexture(canvas, renderer) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return texture;
}

export async function initPhrasebook(wrap) {
  if (!wrap || wrap.dataset.initialized === "true") return;
  const section = wrap.closest("#phrases");
  const stage = wrap.querySelector("[data-phrase-stage]");
  const fallback = wrap.querySelector("[data-phrase-fallback]");
  const live = wrap.querySelector("[data-carousel-live]");
  const counter = section?.querySelector("[data-carousel-count]");
  const previous = section?.querySelector("[data-carousel-prev]");
  const next = section?.querySelector("[data-carousel-next]");
  if (!stage) return;

  if (document.fonts?.ready) {
    try { await document.fonts.ready; } catch { /* draw with the fallbacks instead */ }
  }

  const count = PHRASES.length;
  const stepAngle = (Math.PI * 2) / count;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  } catch {
    return;
  }
  if (!renderer.getContext()) return;

  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.setAttribute("aria-hidden", "true");
  stage.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 80);
  const group = new THREE.Group();
  scene.add(group);

  const geometry = new THREE.PlaneGeometry(CARD_W, CARD_H);
  for (let i = 0; i < count; i += 1) {
    const canvas = drawCard(PHRASES[i]);
    const material = new THREE.MeshBasicMaterial({
      map: cardTexture(canvas, renderer),
      transparent: true,
      depthWrite: false,
      side: THREE.FrontSide
    });
    const card = new THREE.Mesh(geometry, material);
    const angle = i * stepAngle;
    card.position.set(Math.sin(angle) * RADIUS, 0, Math.cos(angle) * RADIUS);
    card.rotation.y = angle;
    group.add(card);
  }

  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let reduceMotion = motionQuery.matches;
  let activeStep = 0;
  let currentAngle = 0;
  let targetAngle = 0;
  let animFrame = null;
  let lastTime = 0;
  let lastAnnounced = -1;
  let dragging = false;
  let dragStartX = 0;
  let dragStartAngle = 0;
  let dragPointerId = null;
  let stageWidth = 0;
  let stageHeight = 0;
  let resizeFrame = null;

  function normalizedIndex(step) {
    return ((step % count) + count) % count;
  }

  function render() {
    renderer.render(scene, camera);
  }

  function announce(index) {
    const phrase = PHRASES[index];
    if (counter) {
      counter.textContent = `${String(index + 1).padStart(2, "0")} / ${String(count).padStart(2, "0")}`;
    }
    if (live && index !== lastAnnounced) {
      live.textContent = `Phrase ${index + 1} of ${count}: ${phrase.text} ${phrase.category}.`;
      lastAnnounced = index;
    }
  }

  function drawAtCurrentAngle() {
    group.rotation.y = -currentAngle;
    render();
  }

  function stopAnimation() {
    if (animFrame !== null) {
      cancelAnimationFrame(animFrame);
      animFrame = null;
    }
    lastTime = 0;
  }

  function snapNow() {
    stopAnimation();
    currentAngle = targetAngle;
    drawAtCurrentAngle();
  }

  function tick(now) {
    if (lastTime === 0) lastTime = now;
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    const difference = targetAngle - currentAngle;
    if (Math.abs(difference) < 0.0015) {
      currentAngle = targetAngle;
      animFrame = null;
      lastTime = 0;
      drawAtCurrentAngle();
      return;
    }
    currentAngle += difference * (1 - Math.exp(-dt * 11));
    drawAtCurrentAngle();
    animFrame = requestAnimationFrame(tick);
  }

  function easeToTarget() {
    if (reduceMotion) {
      snapNow();
      return;
    }
    if (animFrame === null) {
      lastTime = 0;
      animFrame = requestAnimationFrame(tick);
    }
  }

  function goToStep(step) {
    activeStep = step;
    targetAngle = activeStep * stepAngle;
    announce(normalizedIndex(activeStep));
    easeToTarget();
  }

  function updateSize() {
    const width = Math.max(1, Math.floor(stage.clientWidth));
    const height = Math.max(1, Math.floor(stage.clientHeight));
    if (width === stageWidth && height === stageHeight) return;
    stageWidth = width;
    stageHeight = height;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);

    const aspect = width / height;
    camera.aspect = aspect;
    const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    // A closer, more personal composition when the stage is narrow (phones).
    const t = THREE.MathUtils.clamp((aspect - 0.95) / 0.3, 0, 1);
    const cardFraction = 0.78 + (0.46 - 0.78) * t;
    const distance = RADIUS + CARD_W / (2 * tanHalfFov * aspect * cardFraction);
    camera.position.set(0, 0.42, distance);
    camera.lookAt(0, 0.02, 0);
    camera.updateProjectionMatrix();
    render();
  }

  function requestResize() {
    if (resizeFrame !== null) return;
    resizeFrame = requestAnimationFrame(() => {
      resizeFrame = null;
      updateSize();
    });
  }

  // The stage and fallback share one reserved box, so swapping them cannot move
  // the page. Mark both wrappers ready before measuring the now-visible stage.
  wrap.classList.add("is-ready");
  section?.classList.add("is-ready");
  if (fallback) fallback.setAttribute("aria-hidden", "true");

  updateSize();
  drawAtCurrentAngle();
  announce(0);
  wrap.dataset.initialized = "true";

  previous?.addEventListener("click", () => goToStep(activeStep - 1));
  next?.addEventListener("click", () => goToStep(activeStep + 1));

  const canvas = renderer.domElement;

  function onPointerDown(event) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    dragging = true;
    dragPointerId = event.pointerId;
    dragStartX = event.clientX;
    stopAnimation();
    targetAngle = currentAngle;
    dragStartAngle = currentAngle;
    stage.classList.add("is-grabbing");
    try { canvas.setPointerCapture(event.pointerId); } catch { /* not fatal */ }
  }

  function onPointerMove(event) {
    if (!dragging || event.pointerId !== dragPointerId) return;
    targetAngle = dragStartAngle - (event.clientX - dragStartX) * DRAG_SPEED;
    currentAngle = targetAngle;
    drawAtCurrentAngle();
  }

  function finishDrag(event) {
    if (!dragging || (event && event.pointerId !== dragPointerId)) return;
    dragging = false;
    stage.classList.remove("is-grabbing");
    if (event) {
      try { canvas.releasePointerCapture(event.pointerId); } catch { /* not fatal */ }
    }
    dragPointerId = null;
    activeStep = Math.round(targetAngle / stepAngle);
    targetAngle = activeStep * stepAngle;
    announce(normalizedIndex(activeStep));
    easeToTarget();
  }

  canvas.addEventListener("pointerdown", onPointerDown);
  canvas.addEventListener("pointermove", onPointerMove);
  canvas.addEventListener("pointerup", finishDrag);
  canvas.addEventListener("pointercancel", finishDrag);
  canvas.addEventListener("lostpointercapture", () => finishDrag(null));
  canvas.addEventListener("dragstart", (event) => event.preventDefault());

  if ("ResizeObserver" in window) {
    new ResizeObserver(requestResize).observe(stage);
  } else {
    window.addEventListener("resize", requestResize, { passive: true });
  }

  const onMotionPreference = (event) => {
    reduceMotion = event.matches;
    if (reduceMotion && animFrame !== null) snapNow();
  };
  if (typeof motionQuery.addEventListener === "function") {
    motionQuery.addEventListener("change", onMotionPreference);
  }

  // If the context is lost, keep the last rendered frame on screen and stop
  // trying to animate it. The card remains visible in its most recent state.
  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    stopAnimation();
  });
}
