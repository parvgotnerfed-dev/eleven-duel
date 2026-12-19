import test from "node:test";
import assert from "node:assert/strict";
import { createGame, update, roster, publicGame, type Game } from "../src/game";
import { draw, seats, naturalRoles, MARQUEE } from "../src/market";
import { chip, counter } from "../src/perfect";
import { simulate } from "../src/sim";
import { defaultShape, footballGrade, cricketGrade } from "../src/tactics";
import type { Cricket, Football } from "../src/types";

function offer(g: Game, amount: number) {
  const sold = update(g, 0, { type: "offer", index: g.index, amount }, 1);
  assert.equal(sold.phase, "sold");
  assert.ok(sold.cash.every((v) => v >= 0));
  assert.equal(sold.squads[0].length, sold.squads[1].length);
  assert.equal(new Set(sold.squads.flat()).size, sold.squads.flat().length);
  return update(sold, 0, undefined, sold.end);
}

for (const mode of ["Football", "Cricket"] as const) {
  test(
    mode + " windows cover all positions, with fresh draws and a hidden order",
    () => {
      for (let seed = 0; seed < 50; seed++) {
        const g = createGame(mode, seed, 0);
        for (let i = 0; i < 3; i++) {
          const pos = g.positions.slice(i * 15, i * 15 + 15);
          assert.equal(pos.filter((n) => n === MARQUEE).length, 1);
          assert.ok(
            roster[g.pool[i * 15 + pos.indexOf(MARQUEE)]].overall >= 93,
          );
          assert.equal(new Set(pos.filter((n) => n >= 0)).size, 11);
          pos.forEach(
            (n, j) =>
              n >= 0 &&
              assert.ok(
                naturalRoles(roster[g.pool[i * 15 + j]]).includes(
                  seats(mode)[n],
                ),
              ),
          );
        }
        assert.deepEqual(publicGame(g).pool, [g.pool[0]]);
        assert.deepEqual(publicGame(g).positions, []);
        assert.ok(
          draw(mode, seed + 10, false, g.pool).pool.every(
            (id) => !g.pool.includes(id),
          ),
        );
      }
    },
  );
  test(
    mode +
      " Impossible is winnable, enforces the price grid, and supports exact retries",
    () => {
      for (let seed = 0; seed < 12; seed++) {
        const start = createGame(mode, seed * 9876543, 0, "Impossible");
        assert.equal(start.end, 0);
        assert.ok(start.cash[0] > 0 && start.cash[0] <= 1500);
        for (const amount of [-chip, 1, NaN, Infinity, start.cash[0] + chip]) {
          assert.equal(
            update(start, 0, { type: "offer", index: 0, amount }),
            start,
          );
        }
        assert.equal(update(start, 0, { type: "bid", add: 0 }), start);
        assert.equal(
          update(start, 0, { type: "offer", amount: 0, index: 1 }),
          start,
        );
        assert.equal(
          update(start, 1, { type: "offer", amount: 0, index: 0 }),
          start,
        );
        let g = start;
        for (let i = 0; i < 11; i++) {
          const options = counter(g, g.challenge!, 0);
          assert.ok(options.low <= options.high);
          const miss = options.low > 0 ? 0 : g.cash[0];
          if (miss < options.low || miss > options.high) {
            let fail = offer(g, miss);
            const retry = update(fail, 0, { type: "retry" }, 1);
            assert.deepEqual(retry.pool, start.pool);
            assert.deepEqual(retry.cash, start.cash);
            assert.equal(retry.challenge!.node, 1);
            assert.equal(retry.challenge!.review.length, 0);
            while (fail.phase === "auction") {
              const [a, b] = fail.cash;
              fail = offer(fail, Math.min(a, b));
            }
            assert.notEqual(simulate(fail).winner, 0);
          }
          g = offer(g, seed % 2 ? options.high : options.low);
        }
        assert.equal(g.phase, "match");
        assert.ok(g.challenge!.review.every((d) => d.correct));
        assert.equal(simulate(g).winner, 0);
        const done = update(g, 0, undefined, g.end);
        const retry = update(done, 0, { type: "retry" });
        assert.deepEqual(retry.alternates, start.alternates);
        assert.deepEqual(retry.squads, [[], []]);
      }
    },
  );
  // Independent backward induction. Enumerate every allocation, and for
  // each rival purse verify the exact boundary between wins and losses.
  test(
    mode + " solver agrees with independent minimax on every allocation",
    () => {
      const g = createGame(mode, 543729, 0, "Impossible");
      const cards = [...g.pool, ...g.alternates];
      assert.equal(new Set(cards).size, 22);
      const home: string[] = [],
        away: string[] = [];
      const grade = (ids: string[]) =>
        Number(
          (mode === "Football"
            ? footballGrade(
                ids.map((id) => roster[id]) as Football[],
                defaultShape,
              )
            : cricketGrade(ids.map((id) => roster[id]) as Cricket[], g.pitch)
          ).strength.toFixed(9),
        );
      function check(k: number, i: number): number[] {
        if (i === 11)
          return Array(31).fill(grade(home) > grade(away) ? 0 : Infinity);
        const seat = g.positions[i];
        home[seat] = g.pool[i];
        away[seat] = g.alternates[i];
        const keep = check(2 * k, i + 1);
        home[seat] = g.alternates[i];
        away[seat] = g.pool[i];
        const take = check(2 * k + 1, i + 1);
        return keep.map((cost, b) => {
          if (!Number.isFinite(cost)) return Infinity;
          // Buy at the highest affordable price that leaves the keep branch safe.
          let a = cost;
          while (a - cost < b && take[b - (a - cost) - 1] > a) a++;
          g.cash = [a * chip, b * chip];
          const run = { ...g.challenge!, node: k };
          const info = counter(g, run, 0);
          assert.ok(info.low <= info.high);
          assert.equal(info.high, (a - cost) * chip);
          if (a > 0) {
            g.cash[0] -= chip;
            const bad = counter(g, run, 0);
            assert.ok(bad.low > bad.high);
          }
          return a;
        });
      }
      assert.equal(check(1, 0)[30] * chip, g.challenge!.initial);
    },
  );
}
