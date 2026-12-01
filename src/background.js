const layers = {
  one: document.querySelector(".background__one"),
  two: document.querySelector(".background__two"),
  fade: document.querySelector(".background__fade")
};
const contexts = Object.fromEntries(
  Object.entries(layers).map(([key, canvas]) => [key, canvas.getContext("2d")])
);

let active = "one";
let currentUrl = "";
let loadedImage = null;
let pending = 0;

function sizeCanvases() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  for (const [key, canvas] of Object.entries(layers)) {
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    contexts[key].setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  if (loadedImage) renderImage(loadedImage, active);
}

function drawCover(ctx, image, width, height) {
  const scale = Math.max(width / image.width, height / image.height);
  const drawWidth = image.width * scale;
  const drawHeight = image.height * scale;
  ctx.drawImage(image, (width - drawWidth) / 2, (height - drawHeight) / 2, drawWidth, drawHeight);
}

function drawBokeh(ctx, width, height) {
  const glows = [
    { x: 0.13, y: 0.22, r: 0.22, color: "rgba(80,110,170,0.16)" },
    { x: 0.82, y: 0.18, r: 0.20, color: "rgba(155,90,120,0.14)" },
    { x: 0.72, y: 0.78, r: 0.26, color: "rgba(65,120,135,0.13)" },
    { x: 0.20, y: 0.82, r: 0.24, color: "rgba(160,110,65,0.10)" }
  ];
  ctx.save();
  ctx.globalCompositeOperation = "screen";
  ctx.filter = "blur(32px)";
  for (const glow of glows) {
    const x = width * glow.x;
    const y = height * glow.y;
    const radius = Math.min(width, height) * glow.r;
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, glow.color);
    gradient.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
  ctx.restore();
}

function renderImage(image, canvasKey) {
  const ctx = contexts[canvasKey];
  const width = window.innerWidth;
  const height = window.innerHeight;
  ctx.clearRect(0, 0, width, height);

  const base = ctx.createLinearGradient(0, 0, width, height);
  base.addColorStop(0, "#17191a");
  base.addColorStop(1, "#080909");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.filter = "blur(28px)";
  drawCover(ctx, image, width, height);
  ctx.restore();

  const shade = ctx.createLinearGradient(0, 0, width * 0.8, height);
  shade.addColorStop(0, "rgba(0,0,0,0.74)");
  shade.addColorStop(0.48, "rgba(0,0,0,0.50)");
  shade.addColorStop(1, "rgba(0,0,0,0.84)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, width, height);

  drawBokeh(ctx, width, height);
  const vignette = ctx.createRadialGradient(width * 0.5, height * 0.45, height * 0.1, width * 0.5, height * 0.45, height * 0.85);
  vignette.addColorStop(0, "rgba(0,0,0,0)");
  vignette.addColorStop(1, "rgba(0,0,0,0.42)");
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);
}

function changeBackground(url, { immediate = false } = {}) {
  if (!url || url === currentUrl) return;
  const requestId = ++pending;
  const image = new Image();
  image.onload = () => {
    if (requestId !== pending) return;
    currentUrl = url;
    loadedImage = image;
    const next = active === "one" ? "two" : "one";
    renderImage(image, next);
    layers[next].classList.add("visible");
    if (immediate) layers[active].classList.remove("visible");
    else layers[active].classList.remove("visible");
    active = next;
  };
  image.onerror = () => {
    if (requestId === pending) console.warn("XZ background: image failed to load", url);
  };
  image.src = url;
}

changeBackground("/background-demo.svg", { immediate: true });
sizeCanvases();
window.addEventListener("resize", sizeCanvases, { passive: true });

export { changeBackground };
