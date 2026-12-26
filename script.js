// your colours: blue, periwinkle, lavender, pink
const colours = ["164, 198, 233", "131, 139, 204", "207, 200, 242", "250, 200, 240"];

const size = 90;       // how big the glow is
const lifetime = 1200; // how long it takes to fade, in milliseconds

const canvas = document.querySelector(".trail");
const ctx = canvas.getContext("2d");
const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let dots = [];
let last = null;
let count = 0;
let running = false;

// make the canvas fill the window
function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resize();
window.addEventListener("resize", resize);

// add dots of colour wherever the mouse goes
window.addEventListener("pointermove", (event) => {
  if (calm) return;

  const now = performance.now();
  const from = last && now - last.time < 100 ? last : { x: event.clientX, y: event.clientY };
  const distance = Math.hypot(event.clientX - from.x, event.clientY - from.y);
  const steps = Math.max(1, Math.ceil(distance / 14));

  for (let i = 1; i <= steps; i++) {
    dots.push({
      x: from.x + ((event.clientX - from.x) * i) / steps,
      y: from.y + ((event.clientY - from.y) * i) / steps,
      colour: colours[Math.floor(count / 12) % colours.length],
      born: now,
    });
    count++;
  }

  last = { x: event.clientX, y: event.clientY, time: now };

  if (!running) {
    running = true;
    requestAnimationFrame(draw);
  }
});

// draw the dots and fade them out
function draw(now) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  dots = dots.filter((dot) => now - dot.born < lifetime);

  for (const dot of dots) {
    const life = Math.min(1, 1 - (now - dot.born) / lifetime);
    const radius = size * (0.4 + 0.6 * life);
    const glow = ctx.createRadialGradient(dot.x, dot.y, 0, dot.x, dot.y, radius);
    glow.addColorStop(0, `rgba(${dot.colour}, ${0.22 * life})`);
    glow.addColorStop(1, `rgba(${dot.colour}, 0)`);
    ctx.fillStyle = glow;
    ctx.fillRect(dot.x - radius, dot.y - radius, radius * 2, radius * 2);
  }

  if (dots.length > 0) {
    requestAnimationFrame(draw);
  } else {
    running = false;
  }
}