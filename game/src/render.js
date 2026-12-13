// All drawing: procedural canvas portraits (no image files) + card DOM.
import { cardDef } from "./engine.js";

const KIND_COLORS = { attack: "#e5484d", block: "#3e7bfa", heal: "#30a46c", skill: "#f5b544", power: "#a855f7", poison: "#4d9f0c" };
const KIND_LABEL = { attack: "⚔ ATTACK", block: "⬢ DEFENSE", heal: "♥ HEAL", skill: "✦ SKILL", power: "▲ POWER", poison: "☠ POISON" };

export function cardElement(inst, opts = {}) {
  const def = cardDef(inst);
  const el = document.createElement("button");
  el.className = "card kind-" + def.kind + (def.rare ? " rare" : "") + (opts.dim ? " dim" : "") + (opts.big ? " big" : "");
  el.style.setProperty("--kind", KIND_COLORS[def.kind] || "#888");
  el.innerHTML =
    `<span class="card-cost">${def.cost}</span>` +
    `<span class="card-tag">${def.rare ? "★ RARE · " : ""}${KIND_LABEL[def.kind] || def.kind.toUpperCase()}</span>` +
    `<span class="card-name">${def.name}</span>` +
    `<span class="card-icon">${def.icon}</span>` +
    `<span class="card-text">${def.text}</span>` +
    (opts.key ? `<span class="card-key">${opts.key}</span>` : "");
  if (opts.onClick) el.addEventListener("click", opts.onClick);
  return el;
}

export function hpBar(hp, maxHp, cls) {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hpbar ${cls || ""}"><div class="hpfill" style="width:${pct}%"></div>` +
    `<span class="hptext">HP ${hp} / ${maxHp}</span></div>`;
}

function circle(ctx, x, y, r, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}
function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}
function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath(); ctx.fill();
}
function eyes(ctx, x, y, gap, r, angry) {
  for (const s of [-1, 1]) {
    circle(ctx, x + s * gap, y, r, "#ffffff");
    circle(ctx, x + s * gap, y + r * 0.15, r * 0.55, "#1c1c28");
    circle(ctx, x + s * gap + r * 0.2, y - r * 0.1, r * 0.18, "#ffffff");
    if (angry) {
      ctx.strokeStyle = "#1c1c28"; ctx.lineWidth = r * 0.45; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x + s * gap - s * r * 1.1, y - r * 1.7);
      ctx.lineTo(x + s * gap + s * r * 0.9, y - r * 1.1);
      ctx.stroke();
    }
  }
}

// Mochi the hero cat: orange tabby with a red scarf, drawn big and readable.
export function drawMochi(canvas) {
  const ctx = canvas.getContext("2d");
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  const cx = W / 2;
  // tail
  ctx.strokeStyle = "#e07b39"; ctx.lineWidth = W * 0.07; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(cx + W * 0.26, H * 0.82);
  ctx.quadraticCurveTo(cx + W * 0.48, H * 0.7, cx + W * 0.42, H * 0.42); ctx.stroke();
  ctx.strokeStyle = "#b85c22"; ctx.lineWidth = W * 0.07;
  ctx.beginPath(); ctx.moveTo(cx + W * 0.45, H * 0.55); ctx.lineTo(cx + W * 0.43, H * 0.46); ctx.stroke();
  // body + belly
  ellipse(ctx, cx, H * 0.72, W * 0.30, H * 0.26, "#f0953f");
  ellipse(ctx, cx, H * 0.78, W * 0.19, H * 0.18, "#ffe3c2");
  // feet
  ellipse(ctx, cx - W * 0.17, H * 0.95, W * 0.12, H * 0.05, "#e07b39");
  ellipse(ctx, cx + W * 0.17, H * 0.95, W * 0.12, H * 0.05, "#e07b39");
  // ears
  tri(ctx, cx - W * 0.30, H * 0.30, cx - W * 0.34, H * 0.05, cx - W * 0.08, H * 0.18, "#f0953f");
  tri(ctx, cx + W * 0.30, H * 0.30, cx + W * 0.34, H * 0.05, cx + W * 0.08, H * 0.18, "#f0953f");
  tri(ctx, cx - W * 0.26, H * 0.26, cx - W * 0.29, H * 0.11, cx - W * 0.13, H * 0.19, "#ffb3c2");
  tri(ctx, cx + W * 0.26, H * 0.26, cx + W * 0.29, H * 0.11, cx + W * 0.13, H * 0.19, "#ffb3c2");
  // head + stripes
  circle(ctx, cx, H * 0.36, W * 0.32, "#f7a54d");
  ctx.strokeStyle = "#d97c2b"; ctx.lineWidth = W * 0.035; ctx.lineCap = "round";
  for (const dx of [-0.12, 0, 0.12]) {
    ctx.beginPath(); ctx.moveTo(cx + W * dx, H * 0.09); ctx.lineTo(cx + W * dx, H * 0.17); ctx.stroke();
  }
  ellipse(ctx, cx, H * 0.47, W * 0.18, H * 0.11, "#ffe3c2");
  eyes(ctx, cx, H * 0.34, W * 0.13, W * 0.055, false);
  tri(ctx, cx - W * 0.035, H * 0.43, cx + W * 0.035, H * 0.43, cx, H * 0.475, "#e5484d");
  ctx.strokeStyle = "#8a4b16"; ctx.lineWidth = W * 0.018;
  ctx.beginPath(); ctx.arc(cx, H * 0.47, W * 0.07, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  // whiskers
  ctx.strokeStyle = "#fff3e0"; ctx.lineWidth = W * 0.014;
  for (const s of [-1, 1]) for (const dy of [-0.02, 0.02]) {
    ctx.beginPath(); ctx.moveTo(cx + s * W * 0.16, H * (0.45 + dy));
    ctx.lineTo(cx + s * W * 0.38, H * (0.43 + dy * 2)); ctx.stroke();
  }
  // red scarf: band under the chin + a short hanging tail
  ellipse(ctx, cx, H * 0.655, W * 0.17, H * 0.04, "#e5484d");
  ctx.fillStyle = "#c62f36";
  ctx.fillRect(cx + W * 0.10, H * 0.66, W * 0.085, H * 0.15);
  ctx.fillStyle = "#ffd98a";
  ctx.fillRect(cx + W * 0.10, H * 0.78, W * 0.085, H * 0.03);
  // raised paw
  circle(ctx, cx - W * 0.35, H * 0.62, W * 0.095, "#f0953f");
  circle(ctx, cx - W * 0.35, H * 0.62, W * 0.045, "#ffb3c2");
}

// One procedural portrait per enemy type, big shapes that read at a glance.
export function drawEnemy(canvas, key, overdrive = false) {
  const ctx = canvas.getContext("2d");
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  const cx = W / 2;
  if (key === "dustBunny") {
    for (const [dx, dy, r] of [[-0.2, 0.55, 0.2], [0.2, 0.55, 0.2], [0, 0.42, 0.27], [-0.14, 0.72, 0.18], [0.14, 0.72, 0.18], [0, 0.66, 0.24]])
      circle(ctx, cx + W * dx, H * dy, W * r, "#b8a6c9");
    tri(ctx, cx - W * 0.18, H * 0.24, cx - W * 0.3, H * 0.02, cx - W * 0.04, H * 0.16, "#a58fc0");
    tri(ctx, cx + W * 0.18, H * 0.24, cx + W * 0.3, H * 0.02, cx + W * 0.04, H * 0.16, "#a58fc0");
    eyes(ctx, cx, H * 0.48, W * 0.12, W * 0.05, true);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(cx - W * 0.06, H * 0.60, W * 0.05, H * 0.09);
    ctx.fillRect(cx + W * 0.01, H * 0.60, W * 0.05, H * 0.09);
  } else if (key === "yarnSnake") {
    ctx.strokeStyle = "#e86a92"; ctx.lineWidth = W * 0.16; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(cx - W * 0.3, H * 0.88);
    ctx.bezierCurveTo(cx + W * 0.35, H * 0.8, cx - W * 0.35, H * 0.55, cx + W * 0.1, H * 0.34); ctx.stroke();
    ctx.strokeStyle = "#c94f78"; ctx.lineWidth = W * 0.03;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.arc(cx - W * 0.05 + (i % 2) * W * 0.1, H * (0.82 - i * 0.12), W * 0.09, 0, Math.PI); ctx.stroke();
    }
    circle(ctx, cx + W * 0.14, H * 0.26, W * 0.17, "#f08bab");
    eyes(ctx, cx + W * 0.14, H * 0.23, W * 0.07, W * 0.04, true);
    ctx.strokeStyle = "#e5484d"; ctx.lineWidth = W * 0.025;
    ctx.beginPath(); ctx.moveTo(cx + W * 0.14, H * 0.36); ctx.lineTo(cx + W * 0.14, H * 0.46);
    ctx.moveTo(cx + W * 0.14, H * 0.46); ctx.lineTo(cx + W * 0.08, H * 0.52);
    ctx.moveTo(cx + W * 0.14, H * 0.46); ctx.lineTo(cx + W * 0.20, H * 0.52); ctx.stroke();
    circle(ctx, cx - W * 0.32, H * 0.9, W * 0.11, "#f5b544");
    ctx.strokeStyle = "#d9930d"; ctx.lineWidth = W * 0.02;
    ctx.beginPath(); ctx.arc(cx - W * 0.32, H * 0.9, W * 0.07, 0, Math.PI * 1.5); ctx.stroke();
  } else if (key === "sockGremlin") {
    // A walking sock with a grumpy face and little arms.
    ctx.fillStyle = "#5fb878";
    ctx.beginPath();
    ctx.moveTo(cx - W * 0.16, H * 0.08); ctx.lineTo(cx + W * 0.16, H * 0.08);
    ctx.lineTo(cx + W * 0.16, H * 0.55);
    ctx.quadraticCurveTo(cx + W * 0.42, H * 0.62, cx + W * 0.42, H * 0.8);
    ctx.quadraticCurveTo(cx + W * 0.42, H * 0.96, cx + W * 0.2, H * 0.96);
    ctx.lineTo(cx - W * 0.16, H * 0.96); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#e5484d"; ctx.fillRect(cx - W * 0.16, H * 0.08, W * 0.32, H * 0.07);
    ctx.fillStyle = "#f5b544"; ctx.fillRect(cx - W * 0.16, H * 0.19, W * 0.32, H * 0.05);
    ctx.strokeStyle = "#3f8a57"; ctx.lineWidth = W * 0.06; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(cx - W * 0.16, H * 0.5); ctx.lineTo(cx - W * 0.36, H * 0.34); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + W * 0.16, H * 0.5); ctx.lineTo(cx + W * 0.34, H * 0.66); ctx.stroke();
    eyes(ctx, cx, H * 0.36, W * 0.08, W * 0.045, true);
    ctx.strokeStyle = "#1c1c28"; ctx.lineWidth = W * 0.03;
    ctx.beginPath(); ctx.arc(cx, H * 0.56, W * 0.09, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke();
    ctx.fillStyle = "#ffffff";
    tri(ctx, cx - W * 0.07, H * 0.5, cx - W * 0.02, H * 0.5, cx - W * 0.045, H * 0.57, "#ffffff");
    tri(ctx, cx + W * 0.02, H * 0.5, cx + W * 0.07, H * 0.5, cx + W * 0.045, H * 0.57, "#ffffff");
  } else if (key === "toyMouse") {
    ellipse(ctx, cx, H * 0.62, W * 0.34, H * 0.26, "#9aa3b2");
    circle(ctx, cx - W * 0.3, H * 0.55, W * 0.16, "#9aa3b2");
    circle(ctx, cx - W * 0.34, H * 0.36, W * 0.11, "#9aa3b2");
    circle(ctx, cx - W * 0.34, H * 0.36, W * 0.06, "#ffb3c2");
    tri(ctx, cx - W * 0.58, H * 0.58, cx - W * 0.28, H * 0.46, cx - W * 0.28, H * 0.68, "#8b95a6");
    circle(ctx, cx - W * 0.56, H * 0.58, W * 0.035, "#e5484d");
    eyes(ctx, cx - W * 0.3, H * 0.52, W * 0.001, W * 0.04, true);
    ctx.strokeStyle = "#ffb3c2"; ctx.lineWidth = W * 0.035; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(cx + W * 0.32, H * 0.66);
    ctx.quadraticCurveTo(cx + W * 0.55, H * 0.6, cx + W * 0.48, H * 0.3); ctx.stroke();
    // wind-up key
    ctx.strokeStyle = "#f5b544"; ctx.lineWidth = W * 0.045;
    ctx.beginPath(); ctx.moveTo(cx + W * 0.05, H * 0.4); ctx.lineTo(cx + W * 0.05, H * 0.22); ctx.stroke();
    circle(ctx, cx - W * 0.04, H * 0.16, W * 0.07, "#f5b544");
    circle(ctx, cx + W * 0.14, H * 0.16, W * 0.07, "#f5b544");
    ellipse(ctx, cx - W * 0.12, H * 0.9, W * 0.11, H * 0.045, "#8b95a6");
    ellipse(ctx, cx + W * 0.16, H * 0.9, W * 0.11, H * 0.045, "#8b95a6");
  } else if (key === "grumpyTabby") {
    ellipse(ctx, cx, H * 0.74, W * 0.34, H * 0.24, "#8a5a3b");
    tri(ctx, cx - W * 0.32, H * 0.3, cx - W * 0.38, H * 0.04, cx - W * 0.08, H * 0.16, "#8a5a3b");
    tri(ctx, cx + W * 0.32, H * 0.3, cx + W * 0.38, H * 0.04, cx + W * 0.08, H * 0.16, "#8a5a3b");
    circle(ctx, cx, H * 0.38, W * 0.36, "#a06a42");
    ctx.strokeStyle = "#6e4525"; ctx.lineWidth = W * 0.04; ctx.lineCap = "round";
    for (const dx of [-0.16, -0.05, 0.06, 0.17]) {
      ctx.beginPath(); ctx.moveTo(cx + W * dx, H * 0.07); ctx.lineTo(cx + W * dx, H * 0.16); ctx.stroke();
    }
    eyes(ctx, cx, H * 0.36, W * 0.14, W * 0.06, true);
    tri(ctx, cx - W * 0.04, H * 0.48, cx + W * 0.04, H * 0.48, cx, H * 0.53, "#c62f36");
    ctx.fillStyle = "#ffffff";
    tri(ctx, cx - W * 0.12, H * 0.56, cx - W * 0.05, H * 0.56, cx - W * 0.085, H * 0.65, "#ffffff");
    tri(ctx, cx + W * 0.05, H * 0.56, cx + W * 0.12, H * 0.56, cx + W * 0.085, H * 0.65, "#ffffff");
    ctx.strokeStyle = "#5c3a1e"; ctx.lineWidth = W * 0.025;
    ctx.beginPath(); ctx.moveTo(cx - W * 0.1, H * 0.56); ctx.lineTo(cx + W * 0.1, H * 0.56); ctx.stroke();
    circle(ctx, cx - W * 0.38, H * 0.62, W * 0.11, "#8a5a3b");
    circle(ctx, cx + W * 0.38, H * 0.62, W * 0.11, "#8a5a3b");
  } else { // greatVacuum — the boss
    // hose
    ctx.strokeStyle = "#565d68"; ctx.lineWidth = W * 0.11; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(cx + W * 0.22, H * 0.42);
    ctx.bezierCurveTo(cx + W * 0.55, H * 0.3, cx + W * 0.5, H * 0.62, cx + W * 0.3, H * 0.72); ctx.stroke();
    // body canister
    ctx.fillStyle = "#7d8590";
    ctx.beginPath();
    ctx.moveTo(cx - W * 0.3, H * 0.95); ctx.lineTo(cx - W * 0.3, H * 0.38);
    ctx.quadraticCurveTo(cx - W * 0.3, H * 0.14, cx, H * 0.14);
    ctx.quadraticCurveTo(cx + W * 0.3, H * 0.14, cx + W * 0.3, H * 0.38);
    ctx.lineTo(cx + W * 0.3, H * 0.95); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#e5484d"; ctx.fillRect(cx - W * 0.3, H * 0.62, W * 0.6, H * 0.09);
    ctx.fillStyle = "#aeb6c2"; ctx.fillRect(cx - W * 0.3, H * 0.86, W * 0.6, H * 0.09);
    // dust window with swirling dirt
    circle(ctx, cx, H * 0.48, W * 0.17, "#3a3f47");
    circle(ctx, cx, H * 0.48, W * 0.13, "#6b5b45");
    ctx.strokeStyle = "#c9b48a"; ctx.lineWidth = W * 0.025;
    ctx.beginPath(); ctx.arc(cx, H * 0.48, W * 0.08, 0.4, 4.6); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, H * 0.48, W * 0.045, 2.2, 6.4); ctx.stroke();
    // angry eyes on the dome + grill mouth
    eyes(ctx, cx, H * 0.27, W * 0.11, W * 0.05, true);
    ctx.strokeStyle = "#2c3038"; ctx.lineWidth = W * 0.03; ctx.lineCap = "round";
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(cx + W * i * 0.07, H * 0.75); ctx.lineTo(cx + W * i * 0.07, H * 0.83); ctx.stroke();
    }
    // wheels + suction nozzle aimed at Mochi
    circle(ctx, cx - W * 0.2, H * 0.97, W * 0.07, "#2c3038");
    circle(ctx, cx + W * 0.2, H * 0.97, W * 0.07, "#2c3038");
    tri(ctx, cx - W * 0.3, H * 0.55, cx - W * 0.55, H * 0.42, cx - W * 0.52, H * 0.72, "#565d68");
    ctx.strokeStyle = "#cfd8e3"; ctx.lineWidth = W * 0.022;
    for (const dy of [-0.06, 0, 0.06]) {
      ctx.beginPath(); ctx.moveTo(cx - W * 0.62, H * (0.57 + dy));
      ctx.lineTo(cx - W * 0.5, H * (0.57 + dy * 0.4)); ctx.stroke();
    }
    if (overdrive) {
      // Phase 2: red-hot dome, glowing eyes, steam — reads at a glance.
      ctx.strokeStyle = "rgba(229,72,77,.95)"; ctx.lineWidth = W * 0.045;
      ctx.beginPath(); ctx.arc(cx, H * 0.52, W * 0.44, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "rgba(229,72,77,.28)";
      ctx.beginPath(); ctx.arc(cx, H * 0.52, W * 0.44, 0, Math.PI * 2); ctx.fill();
      circle(ctx, cx - W * 0.11, H * 0.27, W * 0.045, "#ff2d2d");
      circle(ctx, cx + W * 0.11, H * 0.27, W * 0.045, "#ff2d2d");
      ctx.strokeStyle = "#ffd98a"; ctx.lineWidth = W * 0.03; ctx.lineCap = "round";
      for (const dx of [-0.22, 0, 0.22]) {
        ctx.beginPath(); ctx.moveTo(cx + W * dx, H * 0.1);
        ctx.quadraticCurveTo(cx + W * (dx + 0.06), H * 0.02, cx + W * dx, -H * 0.04); ctx.stroke();
      }
    }
  }
}
