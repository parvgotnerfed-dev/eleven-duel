import test from "node:test";
import assert from "node:assert/strict";
import {
  createGame,
  draftBoard,
  players,
  price,
  update,
  naturalRoles,
  groups,
} from "../src/game";
for (const mode of ["Football", "Cricket"] as const) {
  test(
    mode +
      " preview shows each signing exactly once and keeps the other squad private",
    () => {
      const g = createGame(mode, 53, 0);
      const list = players[mode];
      g.squads[1] = list.slice(15, 30).map((p) => p.id);
      for (let i = 0; i <= 15; i++) {
        g.squads[0] = list.slice(0, i).map((p) => p.id);
        const rows = draftBoard(g, 0);
        assert.equal(rows.length, 15);
        assert.deepEqual(
          rows.flatMap((r) => (r.player ? [r.player.id] : [])).sort(),
          [...g.squads[0]].sort(),
        );
        assert.equal(
          rows.slice(11).filter((r) => r.player).length,
          Math.max(0, i - 11),
        );
        assert.equal(
          rows.slice(0, 11).filter((r) => !r.player || r.mismatch).length,
          groups(g, 0).flatMap((x) => x.open).length,
        );
      }
    },
  );
}
test("a natural left winger covers LW", () => {
  const g = createGame("Football", 19, 0);
  g.squads[0] = [players.Football.find((p) => naturalRoles(p)[0] === "LW")!.id];
  assert.equal(
    draftBoard(g, 0).find((r) => r.position === "LW")?.player?.id,
    g.squads[0][0],
  );
});
test("a stale raise cannot spend more than the displayed amount", () => {
  const g = createGame("Cricket", 21, 0);
  const changed = update(g, 0, { type: "bid", add: 25 }, 10);
  assert.equal(
    update(changed, 1, { type: "bid", add: 10, expectedPrice: price(g) }, 20),
    changed,
  );
  assert.equal(
    update(
      changed,
      1,
      { type: "bid", add: 10, expectedPrice: price(changed) },
      20,
    ).bid,
    price(changed) + 10,
  );
});
