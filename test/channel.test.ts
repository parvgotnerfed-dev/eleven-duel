import test from "node:test";
import assert from "node:assert/strict";
import { TabChannel } from "../src/tabChannel";
test(
  "paired fallback channels deliver snapshots, bids and departure",
  { timeout: 3000 },
  async () => {
    Object.assign(globalThis, { window: new EventTarget() });
    const id = crypto.randomUUID();
    const host = new TabChannel(id, "ticket");
    const guest = new TabChannel(id, "ticket");
    try {
      const response = new Promise((resolve) => host.on("data", resolve));
      const close = new Promise<void>((resolve) =>
        host.on("close", () => resolve()),
      );
      host.on("open", () => host.send({ price: 5 }));
      guest.on("data", (data) => guest.send({ bid: 1, previous: data }));
      host.accept();
      assert.deepEqual(await response, { bid: 1, previous: { price: 5 } });
      guest.close();
      await close;
      assert.equal(host.open, false);
    } finally {
      host.close();
      guest.close();
    }
  },
);
