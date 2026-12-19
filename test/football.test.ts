import { strict as assert } from "node:assert";
import test from "node:test";
import {
  createGame,
  update,
  teamSlots,
  draftBoard,
  groups,
  players,
  roster,
  xi,
} from "../src/game";
import {
  formations,
  slots,
  pitchRows,
  defaultShape,
  roleChoices,
  footballGrade,
  fit,
  type Shape,
} from "../src/tactics";
import type { Football } from "../src/types";
import { simulate } from "../src/sim";
import { draw } from "../src/market";
test("Every preset has 11 on-pitch roles and every editable position has a natural signing", () => {
  const pool = players.Football as Football[];
  for (const shape of Object.keys(formations) as Shape[]) {
    const roles = slots(shape);
    assert.equal(roles.length, 11);
    assert.equal(roles[0], "GK");
    assert.deepEqual(
      pitchRows(shape).reverse().flat(),
      roles.map((_, i) => i),
    );
    for (let i = 0; i < roles.length; i++) {
      for (const role of roleChoices(shape, roles, i))
        assert.ok(
          pool.some((p) => fit(p, role) === 1),
          role,
        );
    }
  }
  assert.equal(slots("4-2-2-2").filter((r) => r === "CAM").length, 2);
  const costs = new Map<number, number>();
  for (const p of pool) {
    assert.ok(
      [
        p.pace,
        p.shooting,
        p.passing,
        p.dribbling,
        p.defending,
        p.physical,
      ].every((n) => Number.isInteger(n) && n >= 1 && n <= 99),
      p.name,
    );
    assert.ok(!costs.has(p.overall) || costs.get(p.overall) === p.basePrice);
    costs.set(p.overall, p.basePrice);
  }
});
test("Every football window has a primary CAM, LB and RB including the rematch", () => {
  for (let i = 0; i < 100; i++) {
    const g = draw("Football", i, false);
    for (const { pool } of [g, draw("Football", ~i, false, g.pool)]) {
      for (let j = 0; j < 45; j += 15) {
        const main = pool
          .slice(j, j + 15)
          .map((id) => (roster[id] as Football).preferredRoles[0]);
        for (const r of ["CAM", "LB", "RB"]) assert.ok(main.includes(r));
      }
    }
  }
});
test("Change an individual role while leading, change shape after a sale, and carry both managers through the match", () => {
  let g = createGame("Football", 10, 0);
  g = update(g, 0, { type: "bid", add: 10 }, 105);
  const live = g;
  g = update(
    g,
    0,
    { type: "position", shape: defaultShape, index: 6, value: "CAM" },
    200,
  );
  assert.deepEqual({ ...g, custom: live.custom }, live);
  assert.equal(teamSlots(g, 0).filter((r) => r === "CAM").length, 2);
  assert.equal(teamSlots(g, 1).filter((r) => r === "CAM").length, 1);
  assert.equal(groups(g, 0)[2].open.filter((r) => r === "CAM").length, 2);
  assert.deepEqual(
    draftBoard(g, 0)
      .slice(0, 11)
      .map((r) => r.position),
    teamSlots(g, 0),
  );
  g = update(g, 1, { type: "pass" }, 300);
  const sold = g;
  g = update(g, 1, { type: "shape", value: "5-2-1-2" }, 400);
  assert.equal(g.end, sold.end);
  assert.deepEqual(g.squads, sold.squads);
  assert.deepEqual(g.cash, sold.cash);
  assert.equal(g.shapes[1], "5-2-1-2");
  while (g.phase === "auction" || g.phase === "sold") {
    if (g.phase === "sold" || g.leader !== null)
      g = update(g, 0, undefined, g.end);
    else
      g = update(
        g,
        g.squads[0].length <= g.squads[1].length ? 0 : 1,
        { type: "bid", add: 0 },
        g.end - 1,
      );
  }
  assert.equal(g.phase, "lineup");
  assert.equal(teamSlots(g, 0)[6], "CAM");
  assert.equal(teamSlots(g, 1)[1], "LWB");
  const strengths = ([0, 1] as const).map(
    (s) => footballGrade(xi(g, s) as Football[], teamSlots(g, s)).strength,
  );
  g = update(g, 0, { type: "ready" }, g.end - 1000);
  assert.equal(update(g, 0, { type: "shape", value: "4-3-3" }, g.end - 500), g);
  g = update(g, 1, { type: "ready" }, g.end - 500);
  const result = simulate(g);
  assert.equal(result.winner, strengths[0] > strengths[1] ? 0 : 1);
  for (const s of [0, 1])
    assert.ok(Math.abs(Number(result.strengths![s]) - strengths[s]) <= 0.051);
});
test("Reject stale, invalid or out-of-scope role changes", () => {
  const g = createGame("Football", 777, 0);
  for (const [index, value] of [
    [0, "CAM"],
    [2, "GK"],
    [5, "ST"],
    [11, "CAM"],
    [-1, "CF"],
    [1.5, "LB"],
  ] as const)
    assert.equal(
      update(
        g,
        0,
        { type: "position", shape: defaultShape, index, value },
        100,
      ),
      g,
    );
  for (const state of [
    createGame("Football", 77, 0, "Impossible"),
    createGame("Cricket", 77, 0),
  ]) {
    assert.equal(
      update(state, 0, { type: "shape", value: "4-4-2" }, 100),
      state,
    );
  }
  const changed = update(g, 0, { type: "shape", value: "3-4-2-1" }, 100);
  assert.equal(
    update(
      changed,
      0,
      { type: "position", shape: defaultShape, index: 6, value: "CAM" },
      200,
    ),
    changed,
  );
});
