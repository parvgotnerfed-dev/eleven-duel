import { footballPlayers } from "./data/footballPlayers";
import { cricketPlayers } from "./data/cricketPlayers";
import {
  arrange,
  formations,
  pitches,
  type Shape,
  type Pitch,
} from "./tactics";
import {
  random,
  sides,
  type Side,
  type Pair,
  type Mode,
  type Star,
  type Football,
  type Cricket,
} from "./types";
export const players: Record<Mode, Star[]> = {
  Football: footballPlayers,
  Cricket: cricketPlayers,
};
export const roster: Record<string, Star> = Object.fromEntries(
  Object.values(players)
    .flat()
    .map((p) => [p.id, p]),
);
export const role = (p: Star) => ("position" in p ? p.position : p.role);
export const money = (m: Mode, n: number) =>
  m === "Football" ? "$" + n + "M" : "₹" + n + " Cr";
export type Action =
  | { type: "bid"; add: 0 | 1 | 2 | 5 }
  | { type: "pass" | "ready" | "auto" | "skip" | "rematch" }
  | { type: "swap"; a: number; b: number }
  | { type: "shape"; value: Shape };
export interface Sale {
  id: string;
  owner: Side | null;
  price: number;
  reserve?: boolean;
}
export interface Game {
  mode: Mode;
  seed: number;
  phase: "auction" | "sold" | "lineup" | "match" | "verdict";
  end: number;
  revision: number;
  pool: string[];
  index: number;
  bid: number;
  leader: Side | null;
  folded: Pair<boolean>;
  history: Sale[];
  squads: Pair<string[]>;
  cash: Pair<number>;
  ready: Pair<boolean>;
  shapes: Pair<Shape>;
  pitch: Pitch;
  toss: Side;
}
export function createGame(
  mode: Mode,
  seed = crypto.getRandomValues(new Uint32Array(1))[0],
  now = Date.now(),
): Game {
  const r = random(seed);
  function shuffle<T>(a: T[]) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  const quotas: Record<string, number> =
    mode === "Football"
      ? { GK: 5, DEF: 13, MID: 11, FWD: 11 }
      : { WK: 5, BAT: 12, AR: 10, BOWL: 13 };
  const pool = shuffle(
    Object.entries(quotas).flatMap(([pos, n]) =>
      shuffle(players[mode].filter((p) => role(p) === pos)).slice(0, n),
    ),
  ).map((p) => p.id);
  return {
    mode,
    seed,
    phase: "auction",
    end: now + 15000,
    revision: 0,
    pool,
    index: 0,
    bid: 0,
    leader: null,
    folded: [false, false],
    history: [],
    squads: [[], []],
    cash: [100, 100],
    ready: [false, false],
    shapes: ["4-3-3", "4-3-3"],
    pitch: pitches[Math.floor(r() * 3)],
    toss: r() < 0.5 ? 0 : 1,
  };
}
export const squad = (g: Game, s: Side) => g.squads[s].map((id) => roster[id]);
export const xi = (g: Game, s: Side) => squad(g, s).slice(0, 11);
export const price = (g: Game) => g.bid || roster[g.pool[g.index]].basePrice;
export const limit = (g: Game, s: Side) =>
  g.cash[s] - 2 * Math.max(0, 10 - g.squads[s].length);
export function eligible(g: Game, s: Side) {
  return (
    !g.folded[s] &&
    g.squads[s].length < 13 &&
    limit(g, s) >= price(g) + (g.bid ? 1 : 0)
  );
}
function settle(g: Game, now: number) {
  const id = g.pool[g.index];
  g.history.push({ id, owner: g.leader, price: g.bid });
  if (g.leader !== null) {
    g.squads[g.leader].push(id);
    g.cash[g.leader] -= g.bid;
  }
  g.phase = "sold";
  g.end = now + 1450;
}
function auto(g: Game, s: Side) {
  g.squads[s] = arrange(squad(g, s), g.shapes[s]).map((p) => p.id);
}
function next(g: Game, now: number) {
  g.index++;
  g.folded = [false, false];
  g.bid = 0;
  g.leader = null;
  if (g.index === g.pool.length) {
    // Unsold lots go to short squads at the guaranteed minimum. Alternate first choice.
    const remaining = g.history
      .filter((x) => x.owner === null)
      .map((x) => roster[x.id]);
    for (let i = 0; g.squads.some((a) => a.length < 11); i++) {
      const s: Side = i % 2 === 0 ? 0 : 1;
      if (g.squads[s].length >= 11) continue;
      const team = squad(g, s);
      function rank(p: Star) {
        const n = team.filter((q) => role(q) === role(p)).length;
        const quota: Record<string, number> = {
          GK: 1,
          DEF: 4,
          MID: 3,
          FWD: 3,
          WK: 1,
          BAT: 4,
          AR: 2,
          BOWL: 4,
        };
        return (n < quota[role(p)] ? 50 : 0) + p.overall;
      }
      remaining.sort((a, b) => rank(b) - rank(a));
      const id = remaining.shift()!.id;
      g.squads[s].push(id);
      g.cash[s] -= 2;
      g.history.push({ id, owner: s, price: 2, reserve: true });
    }
  }
  if (g.squads.every((a) => a.length >= 11)) {
    g.phase = "lineup";
    g.end = now + 60000;
    sides.forEach((s) => auto(g, s));
    return;
  }
  g.phase = "auction";
  g.end = now + 15000;
  if (!sides.some((s) => eligible(g, s))) settle(g, now);
}
export const duration = (mode: Mode) => (mode === "Football" ? 45000 : 48000);
function finishPhase(g: Game, now: number) {
  if (g.phase === "auction") settle(g, now);
  else if (g.phase === "sold") next(g, now);
  else if (g.phase === "lineup") {
    g.phase = "match";
    g.ready = [false, false];
    g.end = now + duration(g.mode);
  } else if (g.phase === "match") {
    g.phase = "verdict";
    g.ready = [false, false];
    g.end = 0;
  }
}
export function update(
  state: Game,
  s: Side,
  a?: Action,
  now = Date.now(),
): Game {
  const expired = state.end > 0 && now >= state.end;
  if (!expired && !a) return state;
  const g = structuredClone(state);
  g.revision++;
  if (expired) {
    finishPhase(g, now);
    return g;
  }
  if (!a) return state;
  if (g.phase === "auction") {
    if (g.leader === s || !eligible(g, s)) return state;
    if (
      a.type === "bid" &&
      [0, 1, 2, 5].includes(a.add) &&
      (a.add || !g.bid) &&
      price(g) + a.add <= limit(g, s)
    ) {
      g.bid = price(g) + a.add;
      g.leader = s;
      g.end = now + 8000;
    } else if (a.type === "pass") g.folded[s] = true;
    else return state;
    if (!sides.some((t) => t !== g.leader && eligible(g, t))) settle(g, now);
  } else if (g.phase === "lineup" && !g.ready[s]) {
    const ids = g.squads[s];
    if (
      a.type === "swap" &&
      [a.a, a.b].every((i) => Number.isInteger(i) && i >= 0 && i < ids.length)
    ) {
      [ids[a.a], ids[a.b]] = [ids[a.b], ids[a.a]];
    } else if (
      a.type === "shape" &&
      g.mode === "Football" &&
      typeof a.value === "string" &&
      Object.hasOwn(formations, a.value)
    ) {
      g.shapes[s] = a.value;
      auto(g, s);
    } else if (a.type === "auto") auto(g, s);
    else if (a.type === "ready") g.ready[s] = true;
    else return state;
    if (g.ready.every(Boolean)) finishPhase(g, now);
  } else if (g.phase === "match" && a.type === "skip") {
    g.ready[s] = true;
    if (g.ready.every(Boolean)) finishPhase(g, now);
  } else if (g.phase === "verdict" && a.type === "rematch") {
    g.ready[s] = true;
    if (g.ready.every(Boolean)) return createGame(g.mode, undefined, now);
  } else return state;
  return g;
}
export type { Football, Cricket };
