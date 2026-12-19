import {
  draw,
  roster,
  role,
  naturalRoles,
  seats,
  reservePrice,
  floors,
  ceilings,
  windows,
} from "./market";
export { players, roster, role, naturalRoles } from "./market";
import { startingChips, chip, counter, type Challenge } from "./perfect";
import {
  arrange,
  slots,
  zone,
  formations,
  defaultShape,
  roleChoices,
  pitches,
  type Shape,
  type Pitch,
} from "./tactics";
import {
  random,
  sides,
  team,
  type Side,
  type Pair,
  type Mode,
  type Star,
  type Football,
  type Cricket,
} from "./types";
export const BUDGET = 1500;
export const difficulties = ["Easy", "Medium", "Hard", "Impossible"] as const;
export type Difficulty = (typeof difficulties)[number];
export const RAISES = [10, 25, 50] as const;
export const money = (m: Mode, n: number) =>
  (m === "Football" ? "$" : "₹") + n.toLocaleString("en-US") + "M";
export type Action =
  | { type: "offer"; amount: number; index: number }
  | { type: "retry" }
  | { type: "bid"; expectedPrice?: number; add: 0 | (typeof RAISES)[number] }
  | { type: "pass" | "ready" | "auto" | "skip" | "rematch" }
  | { type: "swap"; a: number; b: number }
  | { type: "position"; index: number; value: string; shape: Shape }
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
  round: number;
  reserves: string[];
  positions: number[];
  alternates: string[];
  challenge?: Challenge;
  stage: (typeof windows)[number] | "Impossible";
  index: number;
  bid: number;
  leader: Side | null;
  folded: Pair<boolean>;
  history: Sale[];
  squads: Pair<string[]>;
  cash: Pair<number>;
  ready: Pair<boolean>;
  shapes: Pair<Shape>;
  custom: Pair<string[] | null>;
  pitch: Pitch;
  toss: Side;
  forfeit?: Pair<boolean>;
  ai?: Difficulty;
}
export function createGame(
  mode: Mode,
  givenSeed?: number,
  now = Date.now(),
  ai?: Difficulty,
  avoid: string[] = [],
): Game {
  const seed = givenSeed ?? crypto.getRandomValues(new Uint32Array(1))[0];
  const r = random(seed),
    paired = ai === "Impossible";
  // Online clients need the match seed, never the RNG state of the hidden deck.
  const market = draw(
    mode,
    givenSeed ?? crypto.getRandomValues(new Uint32Array(1))[0],
    paired,
    avoid,
  );
  const pitch = pitches[Math.floor(r() * 3)];
  const g: Game = {
    mode,
    ai,
    seed,
    ...market,
    pitch,
    toss: r() < 0.5 ? 0 : 1,
    phase: "auction",
    end: paired ? 0 : now + 15000,
    revision: 0,
    round: 1,
    stage: paired ? "Impossible" : windows[0],
    index: 0,
    bid: 0,
    leader: null,
    folded: [false, false],
    history: [],
    squads: [[], []],
    cash: [BUDGET, BUDGET],
    ready: [false, false],
    shapes: [defaultShape, defaultShape],
    custom: [null, null],
  };
  if (paired) {
    const initial = startingChips(g) * chip;
    // Never start a challenge if even taking every premium card would fail.
    if (initial > BUDGET)
      return createGame(mode, (seed + 1) >>> 0, now, ai, avoid);
    g.challenge = { initial, node: 1, review: [] };
    g.cash[0] = initial;
  }
  return g;
}
export const teamSlots = (g: Game, s: Side) =>
  g.custom[s] ?? slots(g.shapes[s]);
export const manager = (g: Game, s: Side) =>
  g.ai ? (s === 0 ? "You" : "AI · " + g.ai) : team(s);
export const squad = (g: Game, s: Side) => g.squads[s].map((id) => roster[id]);
export const xi = (g: Game, s: Side) => squad(g, s).slice(0, 11);
export const price = (g: Game) => g.bid || roster[g.pool[g.index]].basePrice;
export const targets: Record<string, number> = {
  GK: 1,
  DEF: 4,
  MID: 3,
  FWD: 3,
  WK: 1,
  BAT: 4,
  AR: 2,
  BOWL: 4,
};
function matchSeats(team: Football[], seats: string[]) {
  // Maximum matching lets a versatile player switch seats, but never cover two.

  const assigned = Array<Football | undefined>(seats.length).fill(undefined);
  function place(p: Football, seen: Set<number>): boolean {
    for (const r of p.preferredRoles) {
      for (let i = 0; i < seats.length; i++) {
        if (seats[i] !== r || seen.has(i)) continue;
        seen.add(i);
        const prior = assigned[i];
        if (!prior || place(prior, seen)) {
          assigned[i] = p;
          return true;
        }
      }
    }
    return false;
  }
  for (const p of [...team].sort((a, b) => b.overall - a.overall))
    place(p, new Set());
  return assigned;
}

// Show the target role and the actual player separately, even for makeshift starters.
export function draftBoard(g: Game, s: Side) {
  const team = squad(g, s);
  const football = g.mode === "Football";
  const seats = football
    ? teamSlots(g, s)
    : ["WK", "BAT", "AR", "BOWL"].flatMap((r) =>
        Array<string>(targets[r]).fill(r),
      );
  const assigned: (Star | undefined)[] = football
    ? matchSeats(team as Football[], seats)
    : Array(11).fill(undefined);
  if (!football) {
    for (const p of [...team].sort((a, b) => b.overall - a.overall)) {
      const i = seats.findIndex((r, j) => r === role(p) && !assigned[j]);
      if (i >= 0) assigned[i] = p;
    }
  }
  const extra = team
    .filter((p) => !assigned.includes(p))
    .sort((a, b) => b.overall - a.overall);
  // Prefer a player from the right line if no natural fit is available.
  for (const sameLine of [true, false]) {
    seats.forEach((r, i) => {
      if (assigned[i]) return;
      const j = extra.findIndex(
        (p) => !sameLine || (football && zone(r) === role(p)),
      );
      if (j >= 0) assigned[i] = extra.splice(j, 1)[0];
    });
  }
  return [...seats, "SUB", "SUB"].map((position, i) => {
    const player = i < 11 ? assigned[i] : extra[i - 11];
    const mismatch =
      !!player && i < 11 && !naturalRoles(player).includes(position);
    return { position, player, mismatch };
  });
}
export function groups(g: Game, s: Side) {
  const team = squad(g, s);
  if (g.mode === "Cricket")
    return ["WK", "BAT", "AR", "BOWL"].map((label) => {
      const members = team.filter((p) => role(p) === label);
      const target = targets[label];
      return {
        label,
        members,
        target,
        open: Array<string>(Math.max(0, target - members.length)).fill(label),
      };
    });
  const seats = teamSlots(g, s);
  const assigned = matchSeats(team as Football[], seats);
  return ["GK", "DEF", "MID", "FWD"].map((label) => {
    const open = seats.filter((r, i) => zone(r) === label && !assigned[i]);
    const members = team.filter((p) => {
      const i = assigned.indexOf(p as Football);
      return (i < 0 ? role(p) : zone(seats[i])) === label;
    });
    return {
      label,
      members,
      target: seats.filter((r) => zone(r) === label).length,
      open,
    };
  });
}

export function limit(g: Game, s: Side) {
  return Math.max(
    0,
    g.cash[s] - reservePrice * Math.max(0, 10 - g.squads[s].length),
  );
}
export function eligible(g: Game, s: Side) {
  return (
    g.phase === "auction" &&
    !g.challenge &&
    !g.folded[s] &&
    g.leader !== s &&
    g.squads[s].length < ceilings[g.round - 1] &&
    limit(g, s) >= price(g) + (g.bid ? RAISES[0] : 0)
  );
}
function sign(g: Game, s: Side, id: string, cost: number, reserve = false) {
  g.history.push({ id, owner: s, price: cost, reserve });
  g.squads[s].push(id);
  g.cash[s] -= cost;
}
function settle(g: Game, now: number) {
  const id = g.pool[g.index];
  if (g.leader === null) g.history.push({ id, owner: null, price: 0 });
  else sign(g, g.leader, id, g.bid);
  g.phase = "sold";
  g.end = now + (g.leader === null ? 550 : 1050);
}
function auto(g: Game, s: Side) {
  g.squads[s] = arrange(squad(g, s), teamSlots(g, s), g.pitch).map((p) => p.id);
}
// A missed window costs an actual squad slot. Reserves are selected from
// outside the auction, so neither manager can recycle a passed star.
function closeWindow(g: Game) {
  for (const s of sides) {
    while (g.squads[s].length < floors[g.round - 1]) {
      const missing = groups(g, s).flatMap((row) => row.open);
      let best = -Infinity,
        pick = 0;
      g.reserves.forEach((id, i) => {
        const p = roster[id],
          fit = naturalRoles(p).some((r) => missing.includes(r));
        const score = (fit ? 6 : 0) - Math.abs(p.overall - 77);
        if (score > best) {
          best = score;
          pick = i;
        }
      });
      sign(g, s, g.reserves.splice(pick, 1)[0], reservePrice, true);
    }
  }
}
function next(g: Game, now: number) {
  g.index++;
  g.folded = [false, false];
  g.bid = 0;
  g.leader = null;
  if (g.challenge) {
    if (g.index === 11) {
      // The pair for a seat is a binding contract, including batting order.
      for (const s of sides)
        g.squads[s] = seats(g.mode).map(
          (_, i) => g.squads[s][g.positions.indexOf(i)],
        );
      g.phase = "match";
      g.end = now + duration(g.mode);
    } else {
      g.phase = "auction";
      g.end = 0;
    }
    return;
  }
  if (
    g.cash.some(
      (v, s) => v < reservePrice * Math.max(0, 11 - g.squads[s].length),
    )
  ) {
    endForfeit(
      g,
      sides.map(
        (s) => g.cash[s] < reservePrice * Math.max(0, 11 - g.squads[s].length),
      ) as Pair<boolean>,
    );
    return;
  }
  // Advance past lots neither manager could bid on, without extra countdowns.
  while (true) {
    if (g.index % 11 === 0) {
      closeWindow(g);
      if (g.index === g.pool.length) {
        g.phase = "lineup";
        g.end = now + 60000;
        sides.forEach((s) => auto(g, s));
        return;
      }
      g.round++;
      g.stage = windows[g.round - 1];
    }
    g.phase = "auction";
    g.end = now + 15000;
    if (sides.some((s) => eligible(g, s))) return;
    g.history.push({ id: g.pool[g.index++], owner: null, price: 0 });
  }
}
function endForfeit(g: Game, failed: Pair<boolean>) {
  g.forfeit = failed;
  g.phase = "verdict";
  g.ready = [false, false];
  g.end = 0;
}
export const duration = (mode: Mode) => (mode === "Football" ? 45000 : 48000);
function finishPhase(g: Game, now: number) {
  if (g.phase === "auction") settle(g, now);
  else if (g.phase === "sold") next(g, now);
  else if (g.phase === "lineup") {
    if (!g.ready.every(Boolean)) {
      endForfeit(g, [!g.ready[0], !g.ready[1]]);
      return;
    }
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
  if (
    g.challenge &&
    a.type === "retry" &&
    s === 0 &&
    (g.phase === "verdict" || g.challenge.review.some((t) => !t.correct))
  ) {
    return {
      ...g,
      phase: "auction",
      index: 0,
      end: 0,
      history: [],
      leader: null,
      bid: 0,
      ready: [false, false],
      squads: [[], []],
      cash: [g.challenge.initial, BUDGET],
      challenge: { initial: g.challenge.initial, node: 1, review: [] },
    };
  }
  if (a.type === "shape" || a.type === "position") {
    if (
      g.mode !== "Football" ||
      g.challenge ||
      g.ready[s] ||
      !["auction", "sold", "lineup"].includes(g.phase)
    )
      return state;
    if (a.type === "shape") {
      if (typeof a.value !== "string" || !Object.hasOwn(formations, a.value))
        return state;
      g.shapes[s] = a.value;
      g.custom[s] = null;
    } else {
      const roles = teamSlots(g, s);
      if (
        a.shape !== g.shapes[s] ||
        !Number.isInteger(a.index) ||
        a.index < 1 ||
        a.index > 10 ||
        roles[a.index] === a.value ||
        !roleChoices(a.shape, roles, a.index).includes(a.value)
      )
        return state;
      roles[a.index] = a.value;
      g.custom[s] = roles.join(" ") === slots(a.shape).join(" ") ? null : roles;
    }
    // A tactical edit does not invalidate an opponent's in-flight bid or reset the clock.
    if (g.phase === "lineup") auto(g, s);
    else g.revision = state.revision;
    return g;
  }
  if (g.phase === "auction" && g.challenge) {
    if (
      s !== 0 ||
      a.type !== "offer" ||
      a.index !== g.index ||
      !Number.isInteger(a.amount) ||
      a.amount < 0 ||
      a.amount > g.cash[0] ||
      a.amount % chip
    )
      return state;
    const result = counter(g, g.challenge, a.amount);
    g.challenge.review.push(result);
    g.challenge.node = 2 * g.challenge.node + Number(result.taken);
    g.leader = result.taken ? 1 : 0;
    g.bid = result.taken ? a.amount + chip : a.amount;
    sign(g, g.leader, g.pool[g.index], g.bid);
    sign(g, result.taken ? 0 : 1, g.alternates[g.index], 0);
    g.phase = "sold";
    g.end = now + 1550;
  } else if (g.phase === "auction") {
    if (g.leader === s || !eligible(g, s)) return state;
    if (
      a.type === "bid" &&
      (a.expectedPrice === undefined || a.expectedPrice === price(g)) &&
      [0, ...RAISES].includes(a.add) &&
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
    } else if (a.type === "auto") auto(g, s);
    else if (a.type === "ready" && ids.length >= 11) g.ready[s] = true;
    else return state;
    if (g.ready.every(Boolean)) finishPhase(g, now);
  } else if (g.phase === "match" && a.type === "skip") {
    g.ready[s] = true;
    if (g.ready.every(Boolean)) finishPhase(g, now);
  } else if (g.phase === "verdict" && a.type === "rematch") {
    g.ready[s] = true;
    if (g.ready.every(Boolean))
      return createGame(g.mode, undefined, now, g.ai, [
        ...g.pool,
        ...g.alternates,
        ...g.squads.flat(),
      ]);
  } else return state;
  return g;
}
export type { Football, Cricket };

// Send only visible lots and no reserve order. Both peers score the same XI.
export function publicGame(g: Game): Game {
  return {
    ...g,
    positions: [],
    reserves: [],
    pool: g.pool.slice(0, g.index + 1),
  };
}
