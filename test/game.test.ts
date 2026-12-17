import test from "node:test";
import assert from "node:assert/strict";
import {
  createGame,
  players,
  role,
  roster,
  update,
  price,
  eligible,
  limit,
  xi,
  type Game,
  type Cricket,
  type Football,
} from "../src/game";
import {
  fit,
  cricketGrade,
  footballGrade,
  slots,
  formations,
  type Shape,
} from "../src/tactics";
import { simulate } from "../src/sim";
import { other, random, sides, type Mode } from "../src/types";
const modes: Mode[] = ["Football", "Cricket"];
function draft(mode: Mode, n: number, passes = false) {
  let game = createGame(mode, n, 0);
  const rng = random(n);
  for (let t = 0; t < 400 && game.phase !== "lineup"; t++) {
    if (game.phase === "sold" || passes || rng() < 0.1)
      game = update(game, 0, undefined, game.end);
    else {
      const side = sides.find((s) => eligible(game, s) && game.leader !== s);
      if (side === undefined) game = update(game, 0, undefined, game.end);
      else
        game = update(
          game,
          side,
          rng() < 0.24
            ? { type: "pass" }
            : { type: "bid", add: game.bid ? (rng() < 0.5 ? 1 : 5) : 0 },
          game.end - 100,
        );
    }
    for (const s of sides)
      assert.ok(game.cash[s] >= 2 * Math.max(0, 11 - game.squads[s].length));
  }
  assert.equal(game.phase, "lineup");
  assert.equal(game.squads.flat().length, new Set(game.squads.flat()).size);
  for (const s of sides) {
    assert.ok(game.squads[s].length >= 11 && game.squads[s].length <= 13);
    assert.equal(
      game.cash[s] +
        game.history
          .filter((x) => x.owner === s)
          .reduce((a, x) => a + x.price, 0),
      100,
    );
  }
  return game;
}
for (const m of modes) {
  test(m + " roster and balanced pool", () => {
    const all = players[m];
    assert.ok(all.length >= 150);
    assert.equal(new Set(all.map((p) => p.name)).size, all.length);
    assert.ok(
      all.every((p) => p.overall >= 82 && p.overall <= 97 && p.basePrice >= 2),
    );
    const g = createGame(m);
    assert.equal(new Set(g.pool).size, 40);
    assert.equal(
      g.pool.filter((id) => ["GK", "WK"].includes(role(roster[id]))).length,
      5,
    );
  });
  test(m + " passes, deadlines, lineup, skip and rematch", () => {
    let g = draft(m, 1, true);
    assert.equal(g.history.filter((h) => h.reserve).length, 22);
    const t = g.end - 60000;
    g = update(g, 0, { type: "swap", a: 0, b: 1 }, t + 100);
    g = update(g, 0, { type: "ready" }, t + 200);
    assert.equal(update(g, 0, { type: "auto" }, t + 300), g);
    g = update(g, 1, undefined, g.end);
    assert.equal(g.phase, "match");
    g = update(
      update(g, 1, { type: "skip" }, g.end - 10),
      0,
      { type: "skip" },
      g.end - 2,
    );
    assert.equal(g.phase, "verdict");
    assert.equal(
      update(update(g, 0, { type: "rematch" }), 1, { type: "rematch" }).phase,
      "auction",
    );
  });
  test(m + " 40 seeded auctions and full matches", () => {
    for (let seed = 100; seed < 140; seed++) {
      const g = draft(m, seed);
      const x = simulate(g);
      assert.deepEqual(x, simulate(structuredClone(g)));
      assert.deepEqual(x.events.at(-1)?.score, x.scores);
      assert.ok(x.events.every((e) => e.time >= 0 && e.time <= 1));
      assert.ok(!JSON.stringify(x).includes("NaN"));
      if (m === "Cricket") {
        assert.equal(x.innings!.length, 2);
        for (const c of x.innings!) {
          assert.ok(c.balls <= 120 && c.wickets <= 10);
          assert.equal(
            c.bat.reduce((a, b) => a + b.runs, c.extras),
            c.runs,
          );
          assert.equal(
            c.bowl.reduce((a, b) => a + b.runs, c.extras),
            c.runs,
          );
          assert.equal(
            c.bowl.reduce((a, b) => a + b.wickets, 0),
            c.wickets,
          );
          assert.equal(
            c.bowl.reduce((a, b) => a + b.balls, 0),
            c.balls,
          );
          assert.ok(c.bowl.every((b) => b.balls <= 24));
        }
      } else {
        assert.equal(parseInt(x.stats[0][1]) + parseInt(x.stats[0][2]), 100);
        for (const s of sides)
          assert.equal(
            Number(x.stats[3][s + 1]),
            Number(x.scores[s]) + Number(x.stats[4][other(s) + 1]),
          );
      }
    }
  });
}
test("bid clock and reserve guard", () => {
  let g: Game = createGame("Football", 99, 0);
  assert.equal(g.end, 15000);
  const opening = price(g);
  g = update(g, 1, { type: "bid", add: 0 }, 12000);
  assert.equal(g.end, 20000);
  assert.equal(update(g, 1, { type: "bid", add: 5 }, 13000), g);
  assert.equal(update(g, 0, { type: "bid", add: 2 }, g.end).phase, "sold");
  g.cash[0] = opening + 21;
  assert.equal(limit(g, 0), opening + 1);
  assert.equal(update(g, 0, { type: "bid", add: 2 }, 14000), g);
  g = update(g, 0, { type: "bid", add: 1 }, 14000);
  assert.equal(g.end, 22000);
  g = update(g, 1, { type: "pass" }, 14500);
  assert.equal(g.phase, "sold");
  assert.equal(g.cash[0], 20);
});
test("formations and missing specialists change evaluations", () => {
  let g = draft("Football", 22, true);
  for (const shape of Object.keys(formations) as Shape[]) {
    g = update(g, 0, { type: "shape", value: shape }, g.end - 100);
    assert.equal(slots(shape).length, 11);
    assert.equal(role(xi(g, 0)[0]), "GK");
  }
  const st = players.Football.find(
    (p) => "position" in p && p.preferredRoles[0] === "ST",
  ) as Football;
  assert.equal(fit(st, "CB"), 0.7);
  const a = xi(g, 0) as Football[];
  const b = [st, ...a.slice(1)];
  assert.ok(
    footballGrade(a, g.shapes[0]).defense >
      footballGrade(b, g.shapes[0]).defense,
  );
  const line = players.Cricket.filter((p) => role(p) === "BAT").slice(
    0,
    11,
  ) as Cricket[];
  const bad = cricketGrade(line, "Green Seamer");
  assert.equal(bad.bowlers.length, 0);
  assert.equal(bad.wk, false);
  assert.equal(bad.death, false);
});
