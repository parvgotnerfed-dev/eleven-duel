import test from "node:test";
import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { createElement, act } from "react";
import { create, type ReactTestRenderer } from "react-test-renderer";
import { useRoom, type Room } from "../src/useRoom";
import { simulate } from "../src/sim";
import { sides, type Side } from "../src/types";
import { eligible, publicGame } from "../src/game";

// Exercise the React host and guest hooks together. Only the data channel and browser shell are doubles.
class Channel extends EventEmitter {
  open = false;
  remote!: Channel;
  metadata?: unknown;
  send(packet: unknown) {
    const copy = structuredClone(packet);
    queueMicrotask(() => this.remote.emit("data", copy));
  }
  close() {
    if (!this.open) return;
    this.open = false;
    this.remote.open = false;
    this.emit("close");
    this.remote.emit("close");
  }
}
const peers = new Map<string, Transport>();
class Transport extends EventEmitter {
  open = false;
  constructor(public id?: string) {
    super();
    if (id) peers.set(id, this);
    queueMicrotask(() => {
      this.open = true;
      this.emit("open");
    });
  }
  connect(id: string, opts: { metadata: unknown }) {
    const a = new Channel(),
      b = new Channel();
    a.remote = b;
    b.remote = a;
    b.metadata = opts.metadata;
    peers.get(id)!.emit("connection", b);
    queueMicrotask(() => {
      a.open = b.open = true;
      a.emit("open");
      b.emit("open");
    });
    return a;
  }
  destroy() {
    if (this.id) peers.delete(this.id);
  }
}
for (const mode of ["Football", "Cricket"] as const)
  test(
    mode +
      " invite auto-join, mirrored auction, pause, reconnect, lineups, verdict and rematch",
    async () => {
      const location = { href: "https://example.org/eleven-duel/" },
        state = new Map();
      const timers = new Set<() => void>();
      Object.assign(globalThis, {
        location,
        IS_REACT_ACT_ENVIRONMENT: true,
        history: {
          pushState: (_: unknown, _t: string, u: URL) =>
            (location.href = u.href),
        },
        sessionStorage: {
          getItem: (k: string) => state.get(k),
          setItem: (k: string, v: string) => state.set(k, v),
        },
        window: {
          setTimeout: () => 0,
          setInterval: (fn: () => void) => timers.add(fn),
          addEventListener: () => {},
          removeEventListener: () => {},
        },
      });
      const clients: Room[] = [];
      function Client({ side }: { side: Side }) {
        clients[side] = useRoom(
          async () =>
            ({ default: Transport }) as unknown as typeof import("peerjs"),
        );
        return null;
      }
      const roots: ReactTestRenderer[] = [];
      const mount = async (side: Side) =>
        act(async () => {
          roots[side] = create(createElement(Client, { side }));
        });
      await mount(0);
      await act(async () => clients[0].online(mode));
      assert.match(location.href, /\/eleven-duel\/\?room=[A-Z]{4}$/);
      await mount(1);
      const same = () =>
        assert.deepEqual(publicGame(clients[0].game!), clients[1].game);
      assert.equal(clients[1].link, "guest");
      assert.equal(clients[1].game!.mode, mode);
      if (mode === "Football") {
        const end = clients[0].game!.end;
        await act(async () => {
          clients[1].act(1, { type: "shape", value: "4-2-2-2" });
          clients[0].act(0, { type: "shape", value: "5-2-1-2" });
        });
        same();
        assert.deepEqual(clients[1].game!.shapes, ["5-2-1-2", "4-2-2-2"]);
        await act(async () =>
          clients[1].act(1, {
            type: "position",
            shape: "4-2-2-2",
            index: 9,
            value: "CF",
          }),
        );
        assert.equal(clients[0].game!.custom[1]?.[9], "CF");
        assert.equal(clients[0].game!.end, end);
      }
      same();
      assert.equal(clients[1].game!.pool.length, 1);
      assert.equal(clients[1].game!.reserves.length, 0);
      const role = mode === "Football" ? "CAM" : "WK";
      await act(async () =>
        clients[1].act(1, { type: "scout", role, remaining: 3 }),
      );
      same();
      assert.equal(clients[0].game!.queue[0].role, role);
      await act(async () => clients[1].act(1, { type: "bid", add: 25 }));
      same();
      assert.equal(clients[0].game!.leader, 1);
      await act(async () => clients[1].act(1, { type: "pause" }));
      same();
      const frozen = clients[0].game!.paused!;
      assert.equal(frozen.by, 1);
      assert.ok(frozen.left > 0 && frozen.left <= 8000);
      await act(async () => clients[0].act(0, { type: "bid", add: 10 }));
      assert.equal(clients[1].game!.leader, 1);
      await act(async () => roots[1].unmount());
      assert.equal(clients[0].link, "lost");
      await mount(1);
      same();
      assert.equal(clients[0].link, "host");
      assert.deepEqual(clients[1].game!.scouts, [3, 2]);
      assert.equal(clients[1].game!.queue[0].role, role);
      const clock = Date.now;
      let now = clock();
      Date.now = () => now;
      try {
        now += 90000;
        await act(async () => timers.forEach((fn) => fn()));
        same();
        assert.deepEqual(clients[1].game!.paused, frozen);
        await act(async () => clients[0].act(0, { type: "resume" }));
        same();
        assert.deepEqual(clients[1].game!.paused!.ready, [true, false]);
        await act(async () => clients[1].act(1, { type: "resume" }));
        same();
        assert.equal(clients[0].game!.paused, undefined);
        assert.equal(clients[0].game!.end, now + frozen.left);
        for (let i = 0; i < 150; i++) {
          const g = clients[0].game!;
          if (g.phase === "lineup") break;
          if (g.phase === "sold") {
            now = g.end;
            await act(async () => {
              timers.forEach((fn) => fn());
            });
          } else {
            const s = sides.find((k) => eligible(g, k) && g.leader !== k)!;
            await act(async () =>
              clients[s].act(
                s,
                g.leader === null ? { type: "bid", add: 0 } : { type: "pass" },
              ),
            );
          }
          same();
        }
        assert.equal(clients[1].game!.phase, "lineup");
        assert.equal(clients[1].game!.history[1].stage, "Scout");
        if (mode === "Football")
          assert.equal(clients[1].game!.custom[1]?.[9], "CF");
        await act(async () => clients[1].act(1, { type: "swap", a: 1, b: 2 }));
        same();
        for (const type of ["ready", "skip", "rematch"] as const) {
          for (const s of sides)
            await act(async () => clients[s].act(s, { type }));
          same();
          if (type === "skip") {
            assert.equal(clients[0].game!.phase, "verdict");
            assert.deepEqual(
              simulate(clients[0].game!),
              simulate(clients[1].game!),
            );
          }
        }
        assert.equal(clients[1].game!.phase, "auction");
      } finally {
        Date.now = clock;
        await act(async () => {
          roots.forEach((root) => root.unmount());
        });
      }
    },
  );
