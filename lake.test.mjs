import assert from "node:assert/strict";
import test from "node:test";
import { createScene } from "./lake.mjs";

// A canvas stub with a solid glyph makes the projection test independent of
// system fonts. Only image sizes and the transforms that affect them matter.
function makeCanvas(width, height) {
  const canvas = { width, height };
  const context = {
    canvas,
    scales: [],
    images: [],
    depth: 0,
    scale(x, y) { this.scales.push([x, y]); },
    save() { this.depth++; },
    restore() { this.depth--; },
    drawImage(image, ...params) { this.images.push([image, ...params]); },
    getImageData() { return { data: new Uint8Array(4 * width * height).fill(255) }; },
  };
  for (const method of ["createLinearGradient", "createRadialGradient"]) {
    context[method] = () => ({ addColorStop() {} });
  }
  for (const method of [
    "fillRect", "fill", "fillText", "translate", "beginPath", "arc", "ellipse",
    "bezierCurveTo", "quadraticCurveTo", "moveTo", "lineTo", "closePath", "stroke",
  ]) {
    context[method] = () => {};
  }
  canvas.getContext = () => context;
  return canvas;
}

test("landscape and portrait screens retain square letters, even on an ultrawide display", () => {
  const scene = createScene(makeCanvas);
  scene.setWords("晚安", "想你");
  for (const [width, height] of [[390,844], [1024,768], [1280,800], [1920,420]]) {
    const ctx = makeCanvas(width, height).getContext("2d");
    scene.draw(ctx, 10.7, 0, true);
    assert.equal(ctx.depth, 0);
    assert.ok(ctx.images.length >= 2 * 1314);
    for (const [x, y] of ctx.scales) assert.ok(Math.abs(x - y) < 1e-8);
    assert.ok(ctx.images[0][0].width <= 4096);
  }
});

test("changing the viewport does not alter the portrait PNG composition", () => {
  const scene = createScene(makeCanvas);
  scene.setWords("月", "光");
  const before = makeCanvas(1080, 1920).getContext("2d");
  const after = makeCanvas(1080, 1920).getContext("2d");
  scene.draw(before, 10.7);
  scene.draw(makeCanvas(1280, 800).getContext("2d"), 10.7, .8, true);
  scene.draw(after, 10.7);
  assert.equal(before.images[0][0].width, 1080);
  assert.deepEqual(after.images, before.images);
  assert.deepEqual(after.scales, [[1,1]]);
});
