import "./style.css";

const canvasLayers = [...document.querySelectorAll(".background canvas")];

function resizeBackground() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  for (const canvas of canvasLayers) {
    canvas.width = width;
    canvas.height = height;
  }
}


window.addEventListener("resize", resizeBackground, { passive: true });
resizeBackground();
