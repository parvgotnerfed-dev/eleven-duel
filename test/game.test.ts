import test from "node:test";
import assert from "node:assert/strict";
import {
  createGame,
  groups,
  BUDGET,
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
function draft(mode: Mode, n: number) {
  let game = createGame(mode, n, 0);
  const rng = random(n);
  for (let t = 0; t < 400 && !["lineup", "verdict"].includes(game.phase); t++) {
    if (game.phase === "sold" || rng() < 0.08)
      game = update(game, 0, undefined, game.end);
    else {
      const preferred = game.squads[0].length <= game.squads[1].length ? 0 : 1;
      const side = ([preferred, other(preferred)] as const).find(
        (s) => eligible(game, s) && game.leader !== s,
      );
      if (side === undefined) game = update(game, 0, undefined, game.end);
      else
        game = update(
          game,
          side,
          game.leader !== null ? { type: "pass" } : { type: "bid", add: 0 },
          game.end - 100,
        );
    }
    for (const s of sides) assert.ok(game.cash[s] >= 0);
  }
  assert.equal(game.phase, "lineup");
  assert.equal(game.squads.flat().length, new Set(game.squads.flat()).size);
  for (const s of sides) {
    assert.ok(game.squads[s].length >= 11 && game.squads[s].length <= 15);
    assert.equal(
      game.cash[s] +
        game.history
          .filter((x) => x.owner === s)
          .reduce((a, x) => a + x.price, 0),
      BUDGET,
    );
  }
  return game;
}
for (const m of modes) {
  test(m + " roster and balanced pool", () => {
    const all = players[m];
    assert.ok(all.length >= 360);
    assert.equal(new Set(all.map((p) => p.name)).size, all.length);
    assert.ok(
      all.every((p) => p.overall >= 74 && p.overall <= 98 && p.basePrice >= 20),
    );
    const g = createGame(m);
    assert.equal(new Set([...g.pool, ...g.reserves]).size, all.length);
    assert.equal(g.pool.length, 45);
    assert.equal(
      g.pool
        .slice(0, 45)
        .filter((id) => ["GK", "WK"].includes(role(roster[id]))).length,
      3,
    );
  });
  test(m + " passes, deadlines, lineup, skip and rematch", () => {
    let g = draft(m, 1);
    const t = g.end - 60000;
    g = update(g, 0, { type: "swap", a: 0, b: 1 }, t + 100);
    g = update(g, 0, { type: "ready" }, t + 200);
    assert.equal(update(g, 0, { type: "auto" }, t + 300), g);
    const timedOut = update(g, 1, undefined, g.end);
    assert.equal(timedOut.phase, "verdict");
    assert.equal(simulate(timedOut).winner, 0);
    g = update(g, 1, { type: "ready" }, t + 400);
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
      const grades = sides.map((s) =>
        m === "Football"
          ? footballGrade(xi(g, s) as Football[], g.shapes[s])
          : cricketGrade(xi(g, s) as Cricket[], g.pitch),
      );
      const [a, b] = grades.map((t) => Number(t.strength.toFixed(9)));
      assert.equal(x.winner, a === b ? null : a > b ? 0 : 1);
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
  assert.equal(update(g, 1, { type: "bid", add: 50 }, 13000), g);
  assert.equal(update(g, 0, { type: "bid", add: 25 }, g.end).phase, "sold");
  const reserve = 10 * 20;
  g.cash[0] = opening + reserve + 10;
  assert.equal(limit(g, 0), opening + 10);
  assert.equal(update(g, 0, { type: "bid", add: 25 }, 14000), g);
  g = update(g, 0, { type: "bid", add: 10 }, 14000);
  assert.equal(g.end, 22000);
  g = update(g, 1, { type: "pass" }, 14500);
  assert.equal(g.phase, "sold");
  assert.equal(g.cash[0], reserve);
});
test("formations and missing specialists change evaluations", () => {
  let g = draft("Football", 22);
  for (const shape of Object.keys(formations) as Shape[]) {
    g = update(g, 0, { type: "shape", value: shape }, g.end - 100);
    assert.equal(slots(shape).length, 11);
    if (g.squads[0].some((id) => role(roster[id]) === "GK"))
      assert.equal(role(xi(g, 0)[0]), "GK");
  }
  const st = players.Football.find(
    (p) => "position" in p && p.preferredRoles[0] === "ST",
  ) as Football;
  assert.equal(fit(st, "CB"), 0.5);
  const a = xi(g, 0) as Football[];
  a[0] = players.Football.find((p) => role(p) === "GK") as Football;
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

test("short squad forfeits rather than receiving unsold stars", () => {
  let g = createGame("Cricket", 77, 0);
  g.index = g.pool.length - 1;
  g.squads = [g.pool.slice(0, 11), g.pool.slice(11, 18)];
  g.phase = "sold";
  g.cash[1] = 0;
  g = update(g, 0, undefined, g.end);
  assert.deepEqual(
    g.squads.map((s) => s.length),
    [11, 7],
  );
  assert.equal(g.phase, "verdict");
  assert.equal(simulate(g).winner, 0);
});

test("balanced cricket XI beats a lone elite bowler on team strength and always on the scoreboard", () => {
  const c = players.Cricket as Cricket[];
  const take = (role: Cricket["role"], count: number, high: boolean) =>
    c
      .filter((p) => p.role === role)
      .sort((a, b) => (high ? b.overall - a.overall : a.overall - b.overall))
      .slice(0, count);
  const strong = [
    ...take("WK", 1, true),
    ...take("BAT", 4, true),
    ...take("AR", 2, true),
    ...take("BOWL", 4, true),
  ];
  const weak = [
    ...take("WK", 1, false),
    ...take("BAT", 4, false),
    ...take("AR", 2, false),
    ...take("BOWL", 3, false),
    c.find((p) => p.name === "Jasprit Bumrah")!,
  ];
  assert.ok(
    cricketGrade(strong, "Green Seamer").strength >
      cricketGrade(weak, "Green Seamer").strength + 10,
  );
  let wins = 0;
  for (let seed = 0; seed < 80; seed++) {
    const g = createGame("Cricket", seed, 0);
    g.squads = [strong.map((p) => p.id), weak.map((p) => p.id)];
    if (simulate(g).winner === 0) wins++;
  }
  assert.equal(wins, 80);
  assert.equal(c.find((p) => p.name === "Mustafizur Rahman")!.overall, 79);
});

for (const mode of modes) {
  test(
    mode +
      " no forced signings or deadlines, only the best unsold lots return once",
    () => {
      let g = createGame(mode, 5, 0);
      const original = [...g.pool];
      for (let i = 0; i < 45; i++) {
        assert.equal(g.mainLot, i + 1);
        g = update(g, 0, undefined, g.end);
        g = update(g, 0, undefined, g.end);
      }
      for (const id of [...original]
        .sort((a, b) => roster[b].overall - roster[a].overall)
        .slice(0, 3)) {
        assert.equal(g.stage, "Second chance");
        assert.equal(g.pool[g.index], id);
        g = update(g, 0, undefined, g.end);
        g = update(g, 0, undefined, g.end);
      }
      assert.equal(g.stage, "Transfers");
      assert.ok(!original.includes(g.pool[g.index]));
      assert.deepEqual(g.cash, [1500, 1500]);
      assert.deepEqual(g.squads, [[], []]);
    },
  );
}

test("the squad tracker distinguishes missing fullbacks and counts versatile players once", () => {
  const g = createGame("Football", 7);
  g.squads[0] = players.Football.filter(
    (p) => "position" in p && p.preferredRoles.join() === "CB",
  )
    .slice(0, 4)
    .map((p) => p.id);
  assert.deepEqual(groups(g, 0)[1].open, ["LB", "RB"]);
  const flexible = players.Football.find(
    (p) =>
      "position" in p &&
      p.preferredRoles.includes("LB") &&
      p.preferredRoles.includes("CB"),
  )!;
  g.squads[0].push(flexible.id);
  assert.deepEqual(groups(g, 0)[1].open, ["RB"]);
  assert.equal(groups(g, 0).flatMap((row) => row.members).length, 5);
});

for (const mode of modes) {
  test(
    mode +
      " strength decides the score for either manager, including ties and narrow wins",
    () => {
      const g = draft(mode, 521);
      const original = structuredClone(g.squads);
      for (const s of sides) {
        g.squads[s] = [...original[0]];
        g.squads[other(s)] = [...original[1]];
        for (let seed = 1; seed <= 80; seed++) {
          g.seed = seed;
          g.toss = seed % 2 === 0 ? 0 : 1;
          const res = simulate(g);
          const [a, b] = res.strengths!.map(Number);
          const expected = a === b ? null : a > b ? 0 : 1;
          assert.equal(res.winner, expected);
          const [home, away] = res.scores.map((x) => parseInt(x));
          assert.equal(home === away ? null : home > away ? 0 : 1, expected);
          assert.deepEqual(res.events.at(-1)?.score, res.scores);
          if (mode === "Football") {
            for (const side of sides)
              assert.equal(
                res.events.filter((e) => e.big && e.side === side).length,
                Number(res.scores[side]),
              );
          } else {
            for (const card of res.innings!) {
              const balls = res.events
                .filter((e) => e.side === card.side)
                .flatMap((e) => e.balls ?? []);
              assert.equal(
                balls.reduce((sum, ball) => sum + (parseInt(ball) || 0), 0),
                card.runs,
              );
              assert.equal(balls.filter((b) => b === "W").length, card.wickets);
              assert.ok(
                card.wickets === 10 ||
                  card.balls === 120 ||
                  res.winner === card.side,
              );
            }
          }
        }
      }
      g.squads[1] = [...g.squads[0]];
      g.shapes[1] = g.shapes[0];
      for (let i = 0; i < 20; i++) {
        g.seed = i;
        const tie = simulate(g);
        assert.equal(tie.winner, null);
        assert.equal(parseInt(tie.scores[0]), parseInt(tie.scores[1]));
      }
    },
  );
}
for (const mode of modes) {
  test(
    mode + " reveals the difference when strengths round to the same tenth",
    () => {
      const g = createGame(mode, 100, 0);
      g.pitch = "Green Seamer";
      const strength = (team: (typeof players)[typeof mode]) =>
        mode === "Football"
          ? footballGrade(team as Football[], g.shapes[0]).strength
          : cricketGrade(team as Cricket[], g.pitch).strength;
      const common = players[mode].filter((_, i) => i % 13 === 0).slice(1, 11);
      const seen = new Map<string, { value: number; ids: string[] }>();
      // Change one pick to produce a real close call using the current player data.
      for (const p of players[mode]) {
        if (common.includes(p)) continue;
        const team = [p, ...common],
          ids = team.map((x) => x.id),
          value = strength(team);
        const prev = seen.get(value.toFixed(1));
        if (prev && Math.abs(prev.value - value) > 1e-6) {
          g.squads = [prev.ids, ids];
          const match = simulate(g);
          assert.equal(match.winner, prev.value > value ? 0 : 1);
          const [a, b] = match.strengths!.map(Number);
          assert.equal(Math.sign(a - b), Math.sign(prev.value - value));
          return;
        }
        seen.set(value.toFixed(1), { value, ids });
      }
      assert.fail("Expected a pair of closely matched teams");
    },
  );
}

for (const mode of modes) {
  test(
    mode + " pauses freeze the exact lot, scout queue, bid and sold interval",
    () => {
      let g = createGame(mode, 21, 0, "Hard");
      const role = mode === "Football" ? "CAM" : "WK";
      g = update(g, 0, { type: "scout", remaining: 3, role }, 1);
      g = update(g, 0, { type: "bid", add: 0 }, 300);
      const frozen = update(g, 0, { type: "pause" }, 3210);
      assert.equal(frozen.end, 0);
      assert.equal(eligible(frozen, 1), false);
      assert.equal(update(frozen, 0, undefined, 99999), frozen);
      assert.equal(update(frozen, 1, { type: "bid", add: 50 }, 99999), frozen);
      assert.equal(update(frozen, 0, { type: "pause" }, 99999), frozen);
      const resumed = update(frozen, 0, { type: "resume" }, 103210);
      assert.deepEqual(resumed, {
        ...g,
        revision: g.revision + 2,
        end: 108300,
      });
      const sold = update(resumed, 1, { type: "pass" }, 103500);
      assert.equal(sold.phase, "sold");
      const wait = update(sold, 0, { type: "pause" }, 104000);
      const next = update(wait, 0, { type: "resume" }, 304000);
      assert.equal(next.end, sold.end + 200000);
      assert.equal(update(next, 0, undefined, next.end).stage, "Scout");
    },
  );
}
test("pausing an untimed offer never creates a countdown", () => {
  const g = createGame("Football", 73, 0, "Impossible");
  const p = update(g, 0, { type: "pause" }, 50);
  assert.equal(update(p, 0, { type: "offer", index: 0, amount: 0 }, 60), p);
  assert.deepEqual(update(p, 0, { type: "resume" }, 5000), {
    ...g,
    revision: 2,
  });
});
