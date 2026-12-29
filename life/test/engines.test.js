// node --test life/test/engines.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
for (const f of ["js-engine", "blood-engine", "engines"]) require(`../web/${f}.js`);
const { Life } = globalThis;

test("every engine agrees for 200 generations", async () => {
  await Life.loadBlood();
  for (const n of [3, 16, 17, 18, 19, 33, 128]) {
    const all = Life.engineIds.map((id) => Life.makeEngine(id, n));
    for (const e of all) Life.seedGrid(e.cur, n);
    for (let g = 0; g < 200; g++) {
      for (const e of all) e.step();
      for (const e of all) assert.deepEqual(e.cur, all[0].cur, `size ${n}, generation ${g}`);
    }
    for (const e of all) e.free();
  }
});

test("switching engines mid-game changes nothing", async () => {
  await Life.loadBlood();
  const n = 64, straight = Life.makeEngine("js", n);
  Life.seedGrid(straight.cur, 7);
  let game = Life.makeEngine("js", n);
  Life.seedGrid(game.cur, 7);
  for (let g = 0; g < 90; g++) {
    if (g % 10 === 0) {
      const next = Life.makeEngine(Life.engineIds[(g / 10) % 3], n);
      next.cur.set(game.cur);
      game.free();
      game = next;
    }
    game.step(); straight.step();
  }
  assert.ok(straight.cur.includes(1), "the game should still be alive");
  assert.deepEqual(game.cur, straight.cur);
});
