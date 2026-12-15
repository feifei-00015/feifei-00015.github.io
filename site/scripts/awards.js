import { clamp } from "./math.js";

const awards = document.querySelector("#awards");
const rows = [...awards.querySelectorAll("li")];
let previousEdge;

// My Taste slides up over the sticky list. IntersectionObserver alone sees
// these rows before the overlay actually uncovers them.
export function revealAwards(ready, tasteBottom) {
  const edge = ready ? Math.max(0, tasteBottom) : Infinity;
  if (edge === previousEdge) return;
  previousEdge = edge;
  const exposed = rows.map(row =>
    edge === 0 || (edge < innerHeight && row.getBoundingClientRect().top + 18 >= edge),
  );
  rows.forEach((row, i) => row.classList.toggle("is-revealed", exposed[i]));
}

// Sample the rendered line breaks without splitting up selectable text or links.
function sampleLetters(element, ctx, box) {
  const nodes = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  ctx.textBaseline = "middle";
  while (nodes.nextNode()) {
    const node = nodes.currentNode;
    const style = getComputedStyle(node.parentElement);
    ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    for (let i = 0; i < node.length; i++) {
      if (!node.data[i].trim()) continue;
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const rect = range.getBoundingClientRect();
      ctx.fillText(node.data[i], rect.left - box.left, rect.top - box.top + rect.height / 2);
    }
  }

  const { width, height, data } = ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height);
  const dots = [];
  const step = width * height > 16000 ? 3 : 2;
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      if (data[4 * (y * width + x) + 3] < 65) continue;
      dots.push({
        x, y,
        dx: Math.random() * 50 - 18,
        dy: (Math.random() - .5) * 54,
        size: .8 + Math.random() * 1.6,
        lead: .15 + Math.random() * .22,
      });
    }
  }
  return dots;
}

function gatherParticles(element) {
  const sweep = element.getAnimations().find(a => a.animationName === "award-write");
  if (!sweep) return;
  const box = element.getBoundingClientRect();
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx || !box.width || !box.height) return;
  canvas.width = Math.ceil(box.width);
  canvas.height = Math.ceil(box.height);
  const dots = sampleLetters(element, ctx, box);
  const ink = getComputedStyle(element).getPropertyValue("--ink");

  // Extra room for the loose particles around the letterforms.
  canvas.width += 64;
  canvas.height += 64;
  canvas.style.left = `${element.offsetLeft - 32}px`;
  canvas.style.top = `${element.offsetTop - 32}px`;
  canvas.setAttribute("aria-hidden", "true");
  element.after(canvas);

  function draw() {
    const progress = sweep.effect.getComputedTiming().progress;
    if (progress === null || progress === 1) {
      canvas.remove();
      return;
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // The centre of the CSS mask travels from -10% to 110% of the text width.
    const edge = progress * 1.2 - .1;
    for (const dot of dots) {
      const distance = dot.x / box.width - edge;
      if (distance > dot.lead || distance < -.08) continue;
      const drift = clamp(distance / dot.lead);
      const spread = drift * drift;
      ctx.globalAlpha = (1 - spread) * clamp(1 + distance / .08) * clamp(progress * 8);
      ctx.fillStyle = dot.size > 1.95 ? "#fff9e7" : ink;
      ctx.fillRect(32 + dot.x + spread * dot.dx, 32 + dot.y + spread * dot.dy, dot.size, dot.size);
    }
    requestAnimationFrame(draw);
  }
  draw();
}

awards.addEventListener("animationstart", (event) => {
  if (event.animationName === "award-write") gatherParticles(event.target);
});
