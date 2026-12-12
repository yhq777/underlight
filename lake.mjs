import { random, ease, position, makeCloud, duration } from "./geometry.mjs";
const w = 1080,
  h = 1920,
  cx = 517,
  horizon = 944;
const tau = 2 * Math.PI;
function gradient(g, colors) {
  colors.forEach(([stop, color]) => g.addColorStop(stop, color));
  return g;
}
function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, color.slice(0, 7) + "00");
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
function mountains(c) {
  const rng = random(572);
  c.fillStyle = gradient(c.createLinearGradient(0, 0, 0, horizon), [
    [0, "#020816"],
    [0.34, "#071634"],
    [0.74, "#113b62"],
    [0.91, "#366582"],
    [1, "#86b1ad"],
  ]);
  c.fillRect(0, 0, w, horizon);
  c.fillStyle = gradient(c.createLinearGradient(0, horizon, 0, h), [
    [0, "#3f7683"],
    [0.12, "#163c53"],
    [0.32, "#0b233a"],
    [0.8, "#051123"],
    [1, "#030710"],
  ]);
  c.fillRect(0, horizon, w, h - horizon);
  glow(c, 228, 280, 458, "#19599a66");
  glow(c, 900, 694, 420, "#457e9b45");
  for (let i = 0; i < 2000; i++) {
    const x = rng() * w,
      y = rng() * 831,
      s = 0.24 + rng() ** 4 * 1.94;
    c.fillStyle = "rgba(190,218,244," + (0.13 + 0.77 * rng()) + ")";
    c.fillRect(x, y, s, s);
  }
  // Three planes of pine-covered hills and their low-contrast reflections.
  for (let layer = 0; layer < 4; layer++) {
    const side = layer % 2 === 0 ? 1 : -1;
    const xs = [];
    for (let i = 0; i <= w; i++) {
      const d = (side * (i - 530)) / 540;
      const m =
        14 +
        Math.max(0, d + 0.32 - 0.08 * layer) * (156 - 14 * layer) +
        Math.max(0, -d - 0.12) * 42;
      const level =
        horizon -
        m *
          (1 +
            0.18 * Math.sin(i * 0.018 + layer * 6) +
            0.061 * Math.cos(i * 0.053 + layer) +
            0.017 * Math.sin(i * 0.213)) +
        layer * 5;
      xs.push(level - 2 * rng());
    }
    for (let dir of [1, -1]) {
      c.save();
      c.translate(0, horizon);
      c.scale(1, dir);
      c.translate(0, -horizon);
      c.globalAlpha = dir === 1 ? 0.93 : 0.49;
      c.fillStyle = ["#254964", "#163850", "#0c2238", "#07192e"][layer];
      c.beginPath();
      c.moveTo(0, horizon);
      xs.forEach((y, i) => c.lineTo(i, Math.min(horizon, y)));
      c.lineTo(w, horizon);
      c.closePath();
      c.fill();
      for (let i = 0; i < w; i += 1 + Math.floor(rng() * 4)) {
        if (xs[i] > horizon - 11) continue;
        const height = (layer + 1) * (1 + 8 * rng()) * (0.23 + Math.abs(i - 500) / 550);
        const top = xs[i] - height;
        c.beginPath();
        c.moveTo(i, top);
        for (let j = 1; j <= 5; j++) {
          const y = top + j * 0.215 * height;
          c.lineTo(i + j * height * 0.027, y);
          c.lineTo(i + 0.02 * height, y - 1.6);
        }
        c.lineTo(i, top + height + 3);
        c.lineTo(i - height * 0.13, top + height);
        c.closePath();
        c.fill();
      }
      c.restore();
    }
  }
  const x = 827,
    y = 387;
  glow(c, x, y, 180, "#f9dc995b");
  glow(c, x, y, 78, "#fbe6ae5b");
  c.fillStyle = "#fff5d4";
  // Two arcs meet at the horns of a crescent.
  c.beginPath();
  c.arc(x, y, 42, -0.38, 3.52);
  c.bezierCurveTo(
    x - 27,
    y + 16,
    x + 26,
    y + 23,
    x + 42 * Math.cos(-0.38),
    y + 42 * Math.sin(-0.38),
  );
  c.fill();
  for (let i = 0; i < 1660; i++) {
    const v = rng() ** 1.3;
    c.fillStyle = "rgba(153,208,237," + (0.019 + rng() * 0.14) + ")";
    c.fillRect(w * rng(), horizon + v * 966, 1 + rng() * (6 + 49 * v), 0.34 + rng() * 1.6);
  }
  // Backlit reeds, hand-built from tapered Bezier curves.
  for (let side of [1, -1]) {
    c.save();
    c.translate(side === 1 ? 0 : w, 0);
    c.scale(side, 1);
    for (let i = 0; i < 190; i++) {
      const x = rng() ** 1.7 * 612,
        y = 1674 + rng() * 455 + Math.pow(x / 612, 0.68) * 230;
      const a = (rng() - 0.33) * 1.65,
        height = (123 + rng() * 454) * (1 - x / 698);
      const x2 = x + height * a * 0.75,
        y2 = y - height,
        b = x + height * a * 0.28;
      c.fillStyle = ["#071321", "#040c16", "#020913", "#0f2030"][i % 4];
      c.beginPath();
      c.moveTo(x - 5, y + 65);
      c.quadraticCurveTo(b - 15, y - height * 0.8, x2, y2);
      c.quadraticCurveTo(b + 5, y - height * 0.65, x + 7, y + 65);
      c.closePath();
      c.fill();
    }
    c.restore();
  }
  return c.canvas;
}

function mask(letter, makeCanvas) {
  const size = 216,
    ctx = makeCanvas(324, 324).getContext("2d", { willReadFrequently: true });
  ctx.font =
    'bold 246px "Songti SC","STSong","Noto Serif CJK SC","PingFang SC","Microsoft YaHei",sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#fff";
  ctx.fillText(letter, 162, 162);
  const data = ctx.getImageData(0, 0, 324, 324).data;
  let minX = 324,
    maxX = 0,
    minY = 324,
    maxY = 0;
  for (let i = 0; i < 324 * 324; i++)
    if (data[i * 4 + 3] > 84) {
      const x = i % 324,
        y = Math.floor(i / 324);
      minX = Math.min(minX, x);
      maxX = Math.max(maxX, x);
      minY = Math.min(minY, y);
      maxY = Math.max(maxY, y);
    }
  if (minX > maxX) throw Error("设备上缺少这个字的字体，请换一个字");
  return Array.from({ length: size }, (_, i) => {
    const x = Math.round(minX + (i / (size - 1)) * (maxX - minX)),
      out = [];
    for (let y = minY; y <= maxY; y++)
      if (data[(y * 324 + x) * 4 + 3] > 84) out.push((y - minY) / Math.max(1, maxY - minY));
    return out;
  });
}
function lantern(makeCanvas, color, core) {
  const el = makeCanvas(52, 52),
    c = el.getContext("2d");
  const light = gradient(c.createRadialGradient(26, 26, 0, 26, 26, 26), [
    [0, core],
    [0.075, core],
    [0.11, color + "da"],
    [0.187, color + "61"],
    [0.3, color + "22"],
    [0.61, color + "0d"],
    [1, color + "00"],
  ]);
  c.fillStyle = light;
  c.fillRect(0, 0, 52, 52);
  return el;
}
export function createScene(makeCanvas) {
  const bg = mountains(makeCanvas(w, h).getContext("2d"));
  const lights = [
    lantern(makeCanvas, "#ffab35", "#fff9c8"),
    lantern(makeCanvas, "#ffd564", "#fff8c7"),
    lantern(makeCanvas, "#93ffd0", "#f2fbff"),
    lantern(makeCanvas, "#51ebf9", "#e5ffff"),
  ];
  const rng = random(6943);
  const glints = Array.from({ length: 316 }, () => [rng() * w, rng(), rng(), rng()]);
  const dust = Array.from({ length: 168 }, () => [
    rng() * w,
    240 + rng() * 1534,
    rng() * tau,
    rng(),
  ]);
  let cloud = [];
  function setWords(a, b) {
    cloud = makeCloud(a, b, (letter) => mask(letter, makeCanvas));
  }
  function draw(c, t, yaw = 0) {
    const phi = (t * tau) / duration;
    const wind = ease((t - 4.65) / 1.48) * (1 - ease((t - 7.17) / 1.83));
    c.save();
    c.scale(c.canvas.width / w, c.canvas.height / h);
    c.drawImage(bg, 0, 0, w, h);
    c.globalCompositeOperation = "lighter";
    for (const [x, u, v, k] of glints) {
      const y = horizon + u * u * 847,
        dx = Math.pow(u, 1.7) * 131;
      const nearMoon = Math.abs(x - 827) < 22 + 65 * u && y < 1610;
      c.fillStyle = nearMoon ? "#edc781" : "#79c8e2";
      c.globalAlpha =
        (nearMoon ? 0.28 : 0.11) * (0.5 + 0.5 * Math.cos(phi * (5 + Math.floor(v * 5)) + k * 42));
      c.fillRect(x + Math.sin(phi * 3 + k * 9) * (9 + u * 15), y, 2 + v * (23 + dx), 0.6 + u * 1.8);
    }
    for (const [x0, y0, a, k] of dust) {
      let x = x0 + 46 * Math.sin(phi * 2 + a),
        y = y0 + 62 * Math.cos(phi + a * 2);
      const big = 1 + Math.pow(k, 4) * 65;
      c.globalAlpha = 0.11 + (0.22 + 0.32 * k) * (0.5 + 0.5 * Math.sin(phi * 3 + a));
      c.drawImage(lights[y < horizon ? 1 : 2], x - big / 2, y - big / 2, big, big);
    }
    for (const p of cloud) {
      const [x, u, v, fly] = position(p, t, yaw);
      const light = 0.68 + 0.29 * Math.sin(phi * 9 + p.phase) + 0.03 * Math.cos(phi * 25 + p.phase);
      const r = p.size * 8.7 * (1 + 0.11 * Math.cos(phi * 8 + p.phase)) * (1 - 0.13 * fly);
      const px = x + cx,
        py = horizon - u;
      const co = p.tone < 0.06 ? 2 : p.tone > 0.61 ? 1 : 0;
      c.globalAlpha = light;
      c.drawImage(lights[co], px - r, py - r, r * 2, r * 2);
      // Displace the virtual image along wave fronts at the water surface.
      const amp = 1.8 + wind * 26,
        phase = v * 0.094 + phi * 12;
      const ax = px + amp * (Math.sin(phase + px * 0.013) + 0.46 * Math.cos(v * 0.34 - phi * 8));
      const ay =
        horizon -
        v +
        amp * (0.48 * Math.cos(phase * 0.7 + px * 0.06) + wind * Math.sin(p.phase + phi * 4));
      if (ay > horizon) {
        const q = r * (1.02 + 0.18 * Math.cos(v * 0.11 - phi * 16) + wind);
        c.globalAlpha = light * (0.74 - 0.45 * wind);
        c.drawImage(lights[p.tone > 0.18 ? 2 : 3], ax - q, ay - r * 0.78, q * 2, r * 1.56);
      }
    }
    c.globalAlpha = 1;
    // An elliptical wave crosses the hidden sentence as the wind subsides.
    for (let i = 0; i < 4; i++) {
      const f = (t - 5.1 - i * 0.34) / 3.6;
      if (f < 0 || f > 1) continue;
      c.strokeStyle = "#98e8f5";
      c.lineWidth = 2.5 * (1 - f);
      c.globalAlpha = Math.sin(f * Math.PI) * 0.56;
      c.beginPath();
      c.ellipse(548, 1194, 520 * f, 119 * f, 0, 0, tau);
      c.stroke();
    }
    c.restore();
  }
  return { setWords, draw };
}
