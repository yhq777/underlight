import test from "node:test";
import assert from "node:assert/strict";
import {
  count,
  intersect,
  project,
  position,
  makeCloud,
  parseWords,
  pairColumns,
  random,
} from "./geometry.mjs";
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-8);
test("The real and mirror points project into the requested two heights", () => {
  for (let u = 78; u < 420; u += 7)
    for (let v = -403; v < 0; v += 6) {
      const [y, z] = intersect(u, v);
      assert.ok(y > 0);
      const [a, b, d] = project(-172, y, z);
      near(a, -172);
      near(b, u);
      near(d, v);
    }
});
const fake = () => [[0.1, 0.2], [], [0.75, 0.85], [], [0.15, 0.25]];
test("All 1,314 points stay on the same upper strokes when the reflection changes", () => {
  for (const group of ["晚", "晚安", "我爱你", "一二三四"]) {
    const points = makeCloud(group, group, fake);
    assert.equal(points.length, count);
    let changes = 0;
    for (const p of points) {
      const [, u, v] = project(p.x, p.flatY, 0);
      const [, u1, v1] = project(p.x, p.y, p.z);
      near(u, u1);
      near(u, -v);
      if (Math.abs(v - v1) > 10) changes++;
      position(p, 0).forEach((x, i) => near(x, position(p, 16)[i]));
    }
    assert.ok(changes > 200);
  }
});
test("Non-overlapping columns cannot be used in both views", () => {
  assert.throws(() => pairColumns([[0], []], [[], [1]], 10, random(1)));
  assert.throws(() => makeCloud("晚安", "你", fake));
  assert.equal(parseWords("想🌙你 ！"), "想你");
  assert.equal(parseWords("1234567"), "1234");
});
