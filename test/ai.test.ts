import test from "node:test";
import assert from "node:assert/strict";
import { aiMove } from "../src/ai";
import {
  createGame,
  difficulties,
  eligible,
  limit,
  price,
  role,
  roster,
  update,
  BUDGET,
  xi,
  type Difficulty,
  type Game,
} from "../src/game";
import { footballGrade, cricketGrade } from "../src/tactics";
import { simulate } from "../src/sim";
import type { Mode, Football, Cricket } from "../src/types";

function draft(mode: Mode, difficulty: Difficulty, seed: number) {
  let g = createGame(mode, seed, 0, difficulty);
  for (let i = 0; i < 1000 && !["verdict", "lineup"].includes(g.phase); i++) {
    if (g.phase === "sold") {
      g = update(g, 0, undefined, g.end);
      continue;
    }
    // Human buys a balanced XI at up to 130M per player.
    const p = roster[g.pool[g.index]],
      pos = role(p);
    const count = g.squads[0].filter((id) => role(roster[id]) === pos).length;
    const target: Record<string, number> = {
      GK: 1,
      DEF: 4,
      MID: 3,
      FWD: 3,
      WK: 1,
      BAT: 4,
      AR: 2,
      BOWL: 4,
    };
    const humanBid = price(g) + (g.bid ? 10 : 0);
    if (g.leader !== 0 && eligible(g, 0)) {
      const buy =
        g.squads[0].length < 11 &&
        (count < target[pos] || g.pool.length - g.index <= 16) &&
        humanBid <= Math.min(130, limit(g, 0));
      g = update(
        g,
        0,
        buy ? { type: "bid", add: g.bid ? 10 : 0 } : { type: "pass" },
        g.end - 100,
      );
    }
    const move = aiMove(g);
    if (move) {
      const next = update(g, 1, move, g.end - 100);
      assert.notEqual(next, g, "AI must make a legal move");
      g = next;
    } else if (g.phase === "auction") g = update(g, 0, undefined, g.end);
  }
  assert.ok(g.phase === "lineup" || g.phase === "verdict");
  assert.equal(new Set(g.squads.flat()).size, g.squads.flat().length);
  for (const s of [0, 1] as const) {
    assert.ok(g.cash[s] >= 0);
    assert.equal(
      g.cash[s] +
        g.history
          .filter((h) => h.owner === s)
          .reduce((sum, h) => sum + h.price, 0),
      BUDGET,
    );
  }
  return g;
}
for (const mode of ["Football", "Cricket"] as const) {
  test(mode + " AI difficulty, legal purchases, lineups and rematches", () => {
    const grades: number[] = [];
    for (const difficulty of difficulties) {
      if (difficulty === "Impossible") continue; // Paired auctions have a separate exhaustive test.
      let completed = 0,
        score = 0;
      for (let seed = 31; seed < 51; seed++) {
        let g: Game = draft(mode, difficulty, seed);
        assert.equal(g.ai, difficulty);
        if (g.squads[1].length >= 11) {
          completed++;
          // On a full draft the bot locks (and hard may change formation first).
          if (g.phase === "lineup") {
            for (let i = 0; i < 20 && !g.ready[1]; i++) {
              const move = aiMove(g);
              assert.ok(move);
              g = update(g, 1, move, g.end - 100);
            }
            assert.equal(g.ready[1], true);
            const lineup = xi(g, 1);
            score +=
              mode === "Football"
                ? footballGrade(lineup as Football[], g.shapes[1]).strength
                : cricketGrade(lineup as Cricket[], g.pitch).strength;
            g = update(g, 0, { type: "ready" }, g.end - 100);
            assert.equal(g.phase, "match");
            assert.ok(simulate(g).events.length);
            g = update(g, 0, undefined, g.end);
            const rematch = update(update(g, 0, { type: "rematch" }), 1, {
              type: "rematch",
            });
            assert.equal(rematch.ai, difficulty);
          }
        }
      }
      console.log(
        mode,
        difficulty,
        completed,
        "completed, strength",
        score.toFixed(1),
      );
      assert.ok(completed >= 17, "AI should usually finish purchasing its XI");
      grades.push(score);
    }
    assert.ok(
      grades[0] < grades[1] && grades[1] < grades[2],
      "harder difficulty builds stronger teams on benchmark",
    );
  });
}
