const layers = {
  one: document.querySelector(".background__one"),
  two: document.querySelector(".background__two"),
  fade: document.querySelector(".background__fade")
};
const contexts = Object.fromEntries(Object.entries(layers).map(([key, canvas]) => [key, canvas.getContext("2d")])) ;
let active = "one";
let currentUrl = "";
let loadedImage = null;
let pending = 0;

function sizeCanvases() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  for (const canvas of Object.values(layers)) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    contexts[Object.keys(layers).find(key => layers[key] === canvas)].setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  if (loadedImage) renderImage(loadedImage, active);
}


function cover(ctx, image, width, height) {
  const scale = Math.max(width / image.width, height / image.height);
  const drawWidth = image.width * scale;
  const drawHeight = image.height * scale;
  ctx.drawImage(image, (width - drawWidth) / 2, (height - drawHeight) / 2, drawWidth, drawHeight);
}

function paintBase(ctx, width, height) {
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, "#17191a");
  gradient.addColorStop(1, "#080909");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
}

function renderImage(image, canvasKey) {
  const canvas = layers[canvasKey];
  const ctx = contexts[canvasKey];
  const width = window.innerWidth;
  const height = window.innerHeight;
  ctx.clearRect(0, 0, width, height);
  paintBase(ctx, width, height);

  // Background image with Lampa-like heavy blur, crop-to-cover and dark overlay.
  ctx.save();
  ctx.filter = "blur(24px)";
  cover(ctx, image, width, height);
  ctx.restore();

  const overlay = ctx.createLinearGradient(0, 0, width * 0.72, height);
  overlay.addColorStop(0, "rgba(0,0,0,0.72)");
  overlay.addColorStop(0.48, "rgba(0,0,0,0.48)");
  overlay.addColorStop(1, "rgba(0,0,0,0.82)");
  ctx.fillStyle = overlay;
  ctx.fillRect(0, 0, width, height);
}

function changeBackground(url, { immediate = false } = {}) {
  if (!url || url === currentUrl) return;
  currentUrl = url;
  const requestId = ++pending;
  const image = new Image();
  image.crossOrigin = "anonymous";
  image.onload = () => {
    if (requestId !== pending) return;
    loadedImage = image;
    const next = active === "one" ? "two" : "one";
    renderImage(image, next);
    if (immediate) {
      layers[next].classList.add("visible");
      layers[active].classList.remove("visible");
    } else {
      layers[next].classList.add("visible");
      layers[active].classList.remove("visible");
    }
    active = next;
  };
  image.onerror = () => {
    if (requestId !== pending) return;
    console.warn("XZ background: failed to load image", url);
  };
  image.src = url;
}

function demoBackground() {
  // A public sample image to make the background engine visible in the first run.
  changeBackground("https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=2400&q=80", { immediate: true });
}

sizeCanvases();
window.addEventListener("resize", sizeCanvases, { passive: true });
demoBackground();

export { changeBackground };
