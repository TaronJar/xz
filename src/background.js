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

function renderImage(image, key) {
  const ctx = contexts[key];
  const width = window.innerWidth;
  const height = window.innerHeight;
  ctx.clearRect(0, 0, width, height);

  const base = ctx.createLinearGradient(0, 0, width, height);
  base.addColorStop(0, "#17191a");
  base.addColorStop(1, "#080909");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, width, height);

  // Heavy blur, cover scaling, dark gradient and a subtle vignette.
  ctx.save();
  ctx.filter = "blur(26px)";
  drawCover(ctx, image, width, height);
  ctx.restore();

  const shade = ctx.createLinearGradient(0, 0, width * 0.8, height);
  shade.addColorStop(0, "rgba(0,0,0,0.74)");
  shade.addColorStop(0.48, "rgba(0,0,0,0.50)");
  shade.addColorStop(1, "rgba(0,0,0,0.84)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, width, height);

  const vignette = ctx.createRadialGradient(
    width * 0.5, height * 0.45, height * 0.1,
    width * 0.5, height * 0.45, height * 0.85
  );
  vignette.addColorStop(0, "rgba(0,0,0,0)");
  vignette.addColorStop(1, "rgba(0,0,0,0.4)");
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

    // Let the browser register the new canvas pixels before starting opacity transition.
    requestAnimationFrame(() => {
      layers[next].classList.add("visible");
      layers[active].classList.remove("visible");
      if (immediate) {
          layers[next].style.transition = "none";
          requestAnimationFrame(() => { layers[next].style.transition = ""; });
      }
      active = next;
    });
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
