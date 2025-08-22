const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");
const gravityEl = document.getElementById("gravity");
const speedEl = document.getElementById("speed");
const trailEl = document.getElementById("trail");
const spawnButton = document.getElementById("spawn");
const clearButton = document.getElementById("clear");

const center = { x: canvas.width / 2, y: canvas.height / 2 };
let sats = [];

function spawnSatellite() {
  const angle = Math.random() * Math.PI * 2;
  const radius = 120 + Math.random() * 220;
  const x = center.x + Math.cos(angle) * radius;
  const y = center.y + Math.sin(angle) * radius;

  const tangent = angle + Math.PI / 2;
  const speed = Number(speedEl.value) + (Math.random() - 0.5) * 40;

  sats.push({
    x,
    y,
    vx: Math.cos(tangent) * speed,
    vy: Math.sin(tangent) * speed,
    trail: [],
    color: `hsl(${Math.floor(Math.random() * 360)}, 85%, 68%)`
  });
}

function update(dt) {
  const g = Number(gravityEl.value);
  const trailCap = Number(trailEl.value);

  sats.forEach((s) => {
    const dx = center.x - s.x;
    const dy = center.y - s.y;
    const distSq = dx * dx + dy * dy + 70;
    const dist = Math.sqrt(distSq);
    const force = (g / distSq) * dt;

    s.vx += (dx / dist) * force;
    s.vy += (dy / dist) * force;
    s.x += s.vx * dt;
    s.y += s.vy * dt;

    s.trail.push({ x: s.x, y: s.y });
    if (s.trail.length > trailCap) s.trail.shift();
  });

  sats = sats.filter((s) => s.x > -300 && s.x < canvas.width + 300 && s.y > -300 && s.y < canvas.height + 300);
}

function draw() {
  ctx.fillStyle = "rgba(4, 8, 18, 0.18)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const grad = ctx.createRadialGradient(center.x, center.y, 6, center.x, center.y, 62);
  grad.addColorStop(0, "#fff3a8");
  grad.addColorStop(1, "#ff9a37");
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(center.x, center.y, 42, 0, Math.PI * 2);
  ctx.fill();

  sats.forEach((s) => {
    ctx.strokeStyle = s.color;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    s.trail.forEach((p, i) => {
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    });
    ctx.stroke();

    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.arc(s.x, s.y, 4.3, 0, Math.PI * 2);
    ctx.fill();
  });
}

let last = 0;
function frame(ts) {
  if (!last) last = ts;
  const dt = Math.min(0.04, (ts - last) / 1000);
  last = ts;
  update(dt * 120);
  draw();
  requestAnimationFrame(frame);
}

spawnButton.addEventListener("click", spawnSatellite);
clearButton.addEventListener("click", () => {
  sats = [];
  ctx.fillStyle = "#040812";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
});

for (let i = 0; i < 6; i += 1) spawnSatellite();
ctx.fillStyle = "#040812";
ctx.fillRect(0, 0, canvas.width, canvas.height);
requestAnimationFrame(frame);
