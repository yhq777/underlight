import { createScene } from "./lake.mjs";
import { ease, parseWords } from "./geometry.mjs";

const $ = (sel) => document.querySelector(sel);
const canvas = $("canvas"),
  ctx = canvas.getContext("2d", { alpha: false });
const makeCanvas = (width, height) =>
  Object.assign(document.createElement("canvas"), { width, height });
const scene = createScene(makeCanvas);
const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const form = $("form"),
  notice = $("#notice"),
  clue = $("#clue");
let words = ["晚安", "想你"],
  frame = 0,
  elapsed = 0,
  last = 0,
  theta = 0,
  hold = null;
function show(text = "") {
  notice.textContent = text;
}
function schedule() {
  if (!frame && !document.hidden) frame = requestAnimationFrame(draw);
}
function draw(ms) {
  frame = 0;
  if (last && ms - last < 1000 / 30 - 1) {
    schedule();
    return;
  }
  const dt = last ? Math.min(0.085, (ms - last) / 1000) : 0;
  last = ms;
  if (!hold) {
    elapsed = Math.min(11.9, elapsed + dt);
    theta *= Math.exp(-dt * 5.6);
  }
  if (Math.abs(theta) < 0.0008) theta = 0;
  scene.draw(ctx, elapsed, theta);
  clue.style.opacity = String(1 - ease((elapsed - 5.4) / 1.8));
  if (!hold && (elapsed < 11.9 || theta !== 0)) schedule();
}
function play(skip = false) {
  elapsed = skip ? 11.9 : 0;
  theta = last = 0;
  hold = null;
  schedule();
}
function size() {
  const px = Math.ceil(Math.min(1080, canvas.getBoundingClientRect().width * devicePixelRatio));
  canvas.width = Math.ceil(px / 9) * 9;
  canvas.height = (canvas.width * 16) / 9;
  schedule();
}
function loadWords() {
  const params = new URLSearchParams(location.hash.slice(1, 320));
  const top = parseWords(params.get("a") || ""),
    bottom = parseWords(params.get("b") || "");
  try {
    words = top && bottom ? [top, bottom] : ["晚安", "想你"];
    scene.setWords(...words);
  } catch {
    words = ["晚安", "想你"];
    scene.setWords(...words);
    show("链接里的字数不匹配，正在展示默认作品。");
  }
  play(reduce.matches);
}
function address() {
  const url = new URL(location.href);
  url.hash = new URLSearchParams({ a: words[0], b: words[1] }).toString();
  return url.href;
}
function edit(open) {
  form.hidden = !open;
  $(".copy>.actions").hidden = open;
  show();
  if (open) {
    form.elements.air.value = words[0];
    form.elements.water.value = words[1];
    form.elements.air.select();
  }
}
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const input = [form.elements.air, form.elements.water].map((el) => el.value.trim());
  if (input.some((s) => !s || parseWords(s) !== s)) {
    show("每行可写 1 到 4 个汉字、字母或数字，请去掉标点和空格。");
    return;
  }
  try {
    scene.setWords(...input);
  } catch (e) {
    show(e.message);
    return;
  }
  words = input;
  history.replaceState(null, "", address());
  edit(false);
  canvas.scrollIntoView({ block: "center", behavior: reduce.matches ? "instant" : "smooth" });
  play(reduce.matches);
});
$("#write").onclick = () => edit(true);
$("#cancel").onclick = () => edit(false);
$("#replay").onclick = () => play();
$("#share").onclick = async () => {
  const url = address();
  try {
    await navigator.clipboard.writeText(url);
    show("已复制链接，打开后能看到两句话。");
  } catch {
    show("长按复制链接 " + url);
  }
};
$("#save").onclick = () => {
  const out = makeCanvas(1080, 1920);
  scene.draw(out.getContext("2d"), 10.7);
  out.toBlob((blob) => {
    if (!blob) {
      show("导出失败，请再试一次。");
      return;
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "underlight.png";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  });
};
canvas.addEventListener("pointerdown", (e) => {
  if (!e.isPrimary) return;
  hold = { x: e.clientX, angle: theta };
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener("pointermove", (e) => {
  if (!hold || !e.isPrimary) return;
  theta = Math.max(
    -1.48,
    Math.min(1.48, hold.angle + ((e.clientX - hold.x) * 3) / canvas.clientWidth),
  );
  schedule();
});
canvas.addEventListener("lostpointercapture", () => {
  hold = null;
  last = 0;
  schedule();
});
document.addEventListener("visibilitychange", () => {
  last = 0;
  schedule();
});
window.addEventListener("resize", size);
window.addEventListener("hashchange", loadWords);
size();
loadWords();
