import test from "node:test";
import assert from "node:assert/strict";
import {
  createGame,
  update,
  price,
  groups,
  limit,
  eligible,
  publicGame,
  type Game,
} from "../src/game";
import { naturalRoles, roster } from "../src/market";
import type { Side } from "../src/types";

function advance(g: Game) {
  if (g.phase === "auction") g = update(g, 0, undefined, g.end);
  assert.equal(g.phase, "sold");
  return update(g, 0, undefined, g.end);
}
function buy(g: Game, side: Side) {
  assert.ok(eligible(g, side));
  return advance(update(g, side, { type: "bid", add: 0 }, g.end - 1000));
}

for (const mode of ["Football", "Cricket"] as const) {
  const role = mode === "Football" ? "CAM" : "WK";
  const otherRole = mode === "Football" ? "RB" : "AR";
  const scout = { type: "scout", role, remaining: 3 } as const;
  test(
    mode +
      " scouts create shared bonus lots without displacing main lots or resetting the clock",
    () => {
      let g = createGame(mode, 77, 0);
      const original = g.pool.slice();
      assert.equal(update(g, 0, { ...scout, role: "bad" }, 1), g);
      g = update(g, 0, scout, 1);
      assert.equal(update(g, 0, { ...scout, remaining: 2 }, 2), g);
      g = update(g, 1, { ...scout, role: otherRole }, 3);
      assert.equal(g.end, 15000);
      assert.equal(g.revision, 0);
      assert.deepEqual(publicGame(g).pool, [original[0]]);
      g = advance(g);
      assert.equal(g.stage, "Scout");
      assert.ok(naturalRoles(roster[g.pool[1]]).includes(role));
      assert.equal(update(g, 0, scout, g.end - 1), g);
      g = buy(g, 1);
      assert.equal(g.squads[1][0], g.pool[1]);
      assert.ok(naturalRoles(roster[g.pool[2]]).includes(otherRole));
      g = advance(g);
      assert.equal(g.mainLot, 2);
      for (const remaining of [2, 1]) {
        g = advance(update(g, 0, { ...scout, remaining }, g.end - 1));
        assert.equal(g.stage, "Scout");
        g = advance(g);
      }
      assert.deepEqual(g.scouts, [0, 2]);
      assert.equal(update(g, 0, { ...scout, remaining: 0 }, g.end - 1), g);
      assert.equal(new Set(g.pool).size, 49);
      assert.deepEqual(
        g.pool.filter((id) => original.includes(id)),
        original,
      );
    },
  );
  test(
    mode +
      " last-lot requests precede recalls and unavailable requests are refunded",
    () => {
      let g = createGame(mode, 5, 0);
      g.reserves = g.reserves.filter(
        (id) => !naturalRoles(roster[id]).includes(role),
      );
      g = advance(update(g, 0, scout, 1));
      assert.equal(g.scouts[0], 3);
      assert.equal(g.mainLot, 2);
      for (let i = 2; i < 45; i++) g = advance(g);
      g = advance(update(g, 1, { ...scout, role: otherRole }, g.end - 1));
      assert.equal(g.mainLot, 45);
      assert.equal(g.stage, "Scout");
      g = advance(g);
      assert.equal(g.stage, "Second chance");
      assert.equal(update(g, 0, scout, g.end - 1), g);
    },
  );
  test(
    mode +
      " transfers complete two XIs at minimum budget without automatic purchases",
    () => {
      let g = createGame(mode, 31, 0);
      for (let i = 0; i < 48; i++) g = advance(g);
      g.cash = [220, 220];
      g = advance(g);
      const seen = new Set(g.history.map((h) => h.id));
      for (let i = 0; i < 22; i++) {
        const side = i % 2 === 0 ? 1 : 0;
        assert.equal(g.stage, "Transfers");
        const id = g.pool[g.index];
        assert.ok(!seen.has(id));
        seen.add(id);
        const open = groups(g, side).flatMap((x) => x.open);
        assert.ok(naturalRoles(roster[id]).some((r) => open.includes(r)));
        assert.equal(price(g), 20);
        assert.equal(limit(g, side), 20);
        assert.equal(g.squads.flat().length, i);
        g = buy(g, side);
      }
      assert.equal(g.phase, "lineup");
      assert.deepEqual(g.cash, [0, 0]);
    },
  );
  test(
    mode +
      " a full XI can compete for transfers until all four substitutes are signed",
    () => {
      let g = createGame(mode, 77, 0);
      for (let i = 0; i < 48; i++) g = advance(g);
      for (let i = 0; i < 11; i++) g = buy(g, 0);
      for (let i = 0; i < 10; i++) g = buy(g, 1);
      for (let i = 0; i < 4; i++) {
        assert.equal(g.stage, "Transfers");
        g = buy(g, 0);
      }
      assert.equal(eligible(g, 0), false);
      assert.equal(update(g, 0, { type: "bid", add: 0 }, g.end - 1), g);
      g = buy(g, 1);
      assert.equal(g.phase, "lineup");
      assert.deepEqual(
        g.squads.map((a) => a.length),
        [15, 11],
      );
    },
  );
}
