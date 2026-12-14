import { createScene } from "./lake.mjs";
import { parseWords } from "./geometry.mjs";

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
let hideNotice;
function show(text = "", sticky = false) {
  clearTimeout(hideNotice);
  notice.textContent = text;
  if (text && !sticky) hideNotice = setTimeout(() => { notice.textContent = ""; }, 4600);
}
function describeCanvas() {
  canvas.setAttribute("aria-label", "天上写着「" + words[0] + "」，水里藏着「" + words[1] + "」。横向拖动或按左右方向键，松开后回到正面。");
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
  scene.draw(ctx, elapsed, theta, true);
  const hint = hold ? "松开，回到正面" : elapsed < 7.2 ? "等风停一下，再看水里。" : "↔　横向拖动，看萤火虫散开";
  if (clue.textContent !== hint) clue.textContent = hint;
  if (!hold && (elapsed < 11.9 || theta !== 0)) schedule();
}
function play(skip = false) {
  describeCanvas();
  elapsed = skip ? 11.9 : 0;
  theta = last = 0;
  hold = null;
  schedule();
}
function size() {
  const { width, height } = canvas.getBoundingClientRect();
  const ratio = Math.min(devicePixelRatio || 1, 2, Math.sqrt(2073600 / (width * height)));
  canvas.width = Math.max(1, Math.round(width * ratio));
  canvas.height = Math.max(1, Math.round(height * ratio));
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
const editor = $("#editor");
const story = $("#story");
function edit(open) {
  show();
  $("#error").textContent = "";
  if (open) {
    form.elements.air.value = words[0];
    form.elements.water.value = words[1];
    editor.showModal();
    form.elements.air.select();
  } else {
    editor.close();
  }
}
for (const pair of document.querySelectorAll(".pairs button")) {
  pair.onclick = () => {
    [form.elements.air.value, form.elements.water.value] = pair.textContent.split(" / ");
    $("#error").textContent = "";
  };
}
$("#explain").onclick = () => story.showModal();
$("#story .close").onclick = () => story.close();
for (const dialog of [editor, story]) {
  dialog.addEventListener("click", (e) => {
    if (e.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) dialog.close();
  });
}
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const input = [form.elements.air, form.elements.water].map((el) => el.value.trim());
  if (input.some((s) => !s || parseWords(s) !== s)) {
    $("#error").textContent = "每行可写 1 到 4 个汉字、字母或数字，请去掉标点和空格。";
    return;
  }
  try {
    scene.setWords(...input);
  } catch (e) {
    $("#error").textContent = e.message;
    return;
  }
  words = input;
  history.replaceState(null, "", address());
  edit(false);
  play(reduce.matches);
});
$("#write").onclick = () => edit(true);
$("#cancel").onclick = () => edit(false);
$("#replay").onclick = () => {
  show();
  play();
};
$("#share").onclick = async () => {
  const url = address();
  try {
    await navigator.clipboard.writeText(url);
    show("已复制链接，打开后能看到两句话。");
  } catch {
    show("长按复制链接 " + url, true);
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
  schedule();
});
canvas.addEventListener("pointermove", (e) => {
  if (!hold || hold.keyboard || !e.isPrimary) return;
  theta = Math.max(
    -1.48,
    Math.min(1.48, hold.angle + ((e.clientX - hold.x) * 3) / canvas.clientWidth),
  );
  schedule();
});
canvas.addEventListener("keydown", (event) => {
  if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
  event.preventDefault();
  hold = { x: 0, angle: theta, keyboard: true };
  theta = Math.max(-1.48, Math.min(1.48, theta + (event.key === "ArrowLeft" ? -.2 : .2)));
  schedule();
});
function release() {
  hold = null;
  last = 0;
  if (reduce.matches) theta = 0;
  schedule();
}
canvas.addEventListener("keyup", () => { if (hold?.keyboard) release(); });
canvas.addEventListener("blur", release);
canvas.addEventListener("lostpointercapture", release);
document.addEventListener("visibilitychange", () => {
  last = 0;
  schedule();
});
window.addEventListener("resize", size);
window.addEventListener("hashchange", loadWords);
size();
loadWords();
