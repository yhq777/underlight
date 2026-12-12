// The projected height of a point is y cos(a) + z sin(a).
// Its virtual image below the lake has height -y cos(a) + z sin(a).
export const angle = Math.PI / 6;
const c = Math.cos(angle),
  s = Math.sin(angle);
export const count = 1314;
export const duration = 16;
export function intersect(top, reflected) {
  return [(top - reflected) / (2 * c), (top + reflected) / (2 * s)];
}
export function project(x, y, z, yaw = 0) {
  const X = Math.cos(yaw) * x + Math.sin(yaw) * z;
  const Z = Math.cos(yaw) * z - Math.sin(yaw) * x;
  return [X, y * c + Z * s, -y * c + Z * s];
}
export function random(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
export function ease(x) {
  const t = Math.min(1, Math.max(0, x));
  return t * t * t * (10 + t * (-15 + t * 6));
}
export function parseWords(str) {
  return [...str.normalize("NFC").replace(/[^\p{L}\p{N}]/gu, "")].slice(0, 4).join("");
}

// Each lit column may contain several disconnected strokes. Sample across
// both masks. Only keep columns where both projections can have ink.
export function pairColumns(A, B, n, rng) {
  const bins = [];
  let total = 0;
  for (let x = 0; x < A.length; x++) {
    const a = A[x],
      b = B[x];
    if (a?.length && b?.length) {
      total += 18 + 0.53 * (a.length + b.length) + 0.47 * Math.max(a.length, b.length);
      bins.push({ x, a, b, end: total });
    }
  }
  if (!total) throw Error("两行文字没有共用的笔画位置，请换一组字");
  let k = 0,
    pts = [];
  for (let i = 0; i < n; i++) {
    const u = ((i + rng()) * total) / n;
    while (bins[k].end <= u && k < bins.length - 1) k++;
    const { x, a, b } = bins[k];
    pts.push([x + rng() - 0.5, a[Math.floor(a.length * rng())], b[Math.floor(b.length * rng())]]);
  }
  return pts;
}
const mix = (u, v, f) => u + (v - u) * f;
export function makeCloud(first, second, getColumns) {
  const rng = random(91707);
  const letters = [...first],
    reflection = [...second];
  if (!letters.length || letters.length !== reflection.length)
    throw Error("两行请写相同字数，每行一到四个字");
  const pts = [],
    width = Math.min(368, 764 / letters.length);
  letters.forEach((letter, i) => {
    const a = getColumns(letter),
      b = getColumns(reflection[i]);
    const portion =
      Math.floor(((i + 1) * count) / letters.length) - Math.floor((i * count) / letters.length);
    const pairs = pairColumns(a, b, portion, rng);
    for (const [px, u, v] of pairs) {
      const x = width * (i + 0.5 - letters.length / 2 + 0.88 * (px / a.length - 0.5));
      const top = 242 + width * 0.86 * (0.5 - u);
      const reflected = -242 + width * 0.86 * (0.5 - v);
      const [y, z] = intersect(top, reflected);
      const [flatY] = intersect(top, -top);
      // Each insect has a permanent target and an independent path and phase.
      const theta = rng() * 2 * Math.PI;
      const radius = 1 - rng() ** 3 * 0.23;
      const X = radius * 17 * Math.pow(Math.sin(theta), 3);
      const Y =
        radius *
        (13 * Math.cos(theta) -
          5 * Math.cos(2 * theta) -
          2 * Math.cos(3 * theta) -
          Math.cos(4 * theta));
      pts.push({
        x,
        y,
        z,
        flatY,
        hx: X * 17,
        hy: 319 + Y * 15,
        hz: (rng() - 0.5) * 112,
        phase: 6.283 * rng(),
        bend: (rng() - 0.5) * 568,
        rise: (rng() - 0.18) * 287,
        lag: rng(),
        size: 1.42 + 1.25 * rng(),
        tone: rng(),
      });
    }
  });
  return pts;
}
export function position(p, time, yaw = 0) {
  const t = ((time % duration) + duration) % duration;
  const enter = ease((t - 0.13 - p.lag * 0.72) / 2.88);
  const exit = ease((t - 12.47 - p.lag * 0.44) / 3.03);
  const join = enter - exit;
  const shift = ease((t - 5.58 - p.lag * 0.89) / 2.37);
  const fly = 4 * join * (1 - join),
    cyc = (2 * Math.PI * t) / duration;
  const wobble = 1.34 + 4.3 * (1 - join) + 12 * fly;
  const x = mix(p.hx, p.x, join) + fly * p.bend + wobble * Math.sin(cyc * 6 + p.phase);
  const y =
    mix(p.hy, mix(p.flatY, p.y, shift), join) + fly * p.rise + wobble * Math.cos(cyc * 5 + p.phase);
  const z =
    mix(p.hz, p.z * shift, join) + fly * p.rise * 0.55 + wobble * Math.sin(cyc * 8 + p.phase);
  const spin = (join - 1) * 0.36 * Math.sin(cyc * 2);
  const [xx, up, down] = project(x, y, z, yaw + spin);
  return [xx, up, down, fly];
}
