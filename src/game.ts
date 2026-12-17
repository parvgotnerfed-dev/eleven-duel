import { footballPlayers } from "./data/footballPlayers";
import { cricketPlayers } from "./data/cricketPlayers";
import {
  arrange,
  slots,
  zone,
  formations,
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
export const BUDGET = 1500;
export const difficulties = ["Easy", "Medium", "Hard"] as const;
export type Difficulty = (typeof difficulties)[number];
export const RAISES = [10, 25, 50] as const;
export const money = (m: Mode, n: number) =>
  (m === "Football" ? "$" : "₹") + n.toLocaleString("en-US") + "M";
export type Action =
  | { type: "bid"; expectedPrice?: number; add: 0 | (typeof RAISES)[number] }
  | { type: "pass" | "ready" | "auto" | "skip" | "rematch" }
  | { type: "swap"; a: number; b: number }
  | { type: "shape"; value: Shape };
export interface Sale {
  id: string;
  owner: Side | null;
  price: number;
}
export interface Game {
  mode: Mode;
  seed: number;
  phase: "auction" | "sold" | "lineup" | "match" | "verdict";
  end: number;
  revision: number;
  pool: string[];
  round: number;
  wildcards: string[];
  stage: "Auction" | "Unsold" | "Wildcards";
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
  forfeit?: Pair<boolean>;
  ai?: Difficulty;
}
export function createGame(
  mode: Mode,
  seed = crypto.getRandomValues(new Uint32Array(1))[0],
  now = Date.now(),
  ai?: Difficulty,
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
  const featuredPool = shuffle(
    Object.entries(quotas).flatMap(([pos, n]) => {
      const candidates = players[mode].filter((p) => role(p) === pos);
      // Marquee names dominate each auction, while value picks keep budgets strategic.
      const featured = shuffle(candidates.filter((p) => p.overall >= 90)).slice(
        0,
        Math.ceil(n * 0.6),
      );
      const rest = shuffle(
        candidates.filter((p) => p.overall >= 78 && !featured.includes(p)),
      );
      return [...featured, ...rest].slice(0, n);
    }),
  ).map((p) => p.id);
  const featuredIds = new Set(featuredPool);
  const wildcards = [
    ...shuffle(players[mode].filter((p) => !featuredIds.has(p.id))).map(
      (p) => p.id,
    ),
  ];
  return {
    mode,
    ...(ai ? { ai } : {}),
    seed,
    phase: "auction",
    end: now + 15000,
    revision: 0,
    pool: featuredPool,
    wildcards,
    round: 1,
    stage: "Auction",
    index: 0,
    bid: 0,
    leader: null,
    folded: [false, false],
    history: [],
    squads: [[], []],
    cash: [BUDGET, BUDGET],
    ready: [false, false],
    shapes: ["4-3-3", "4-3-3"],
    pitch: pitches[Math.floor(r() * 3)],
    toss: r() < 0.5 ? 0 : 1,
  };
}
export const manager = (g: Game, s: Side) =>
  g.ai ? (s === 0 ? "You" : "AI · " + g.ai) : team(s);
export const squad = (g: Game, s: Side) => g.squads[s].map((id) => roster[id]);
export const xi = (g: Game, s: Side) => squad(g, s).slice(0, 11);
export const price = (g: Game) => g.bid || roster[g.pool[g.index]].basePrice;
// Unsold lots remain available in later rounds. Sold players are never available again.
export function unsold(g: Game) {
  const bought = new Set(g.squads.flat());
  return g.pool.filter((id) => !bought.has(id));
}
export function available(g: Game) {
  const bought = new Set(g.squads.flat());
  return players[g.mode].filter((p) => !bought.has(p.id)).map((p) => p.id);
}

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
    ? slots(g.shapes[s])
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
export const naturalRoles = (p: Star): string[] =>
  "position" in p ? p.preferredRoles : [p.role];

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
  const seats = slots(g.shapes[s]);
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
function refill(g: Game) {
  g.stage = "Unsold";
  if (g.round === 1) {
    g.pool = unsold(g);
  } else if (g.wildcards.length) {
    g.stage = "Wildcards";
    // Lead each fresh batch with affordable options for missing roles.
    const needs = sides.flatMap((s) =>
      g.squads[s].length < 11
        ? groups(g, s)
            .filter((r) => r.open.length > 0)
            .map((r) => ({ s, label: r.label }))
        : [],
    );
    const picks: string[] = [];
    for (const { s, label } of needs) {
      const i = g.wildcards.findIndex(
        (id) => role(roster[id]) === label && roster[id].basePrice <= g.cash[s],
      );
      if (i >= 0) picks.push(...g.wildcards.splice(i, 1));
    }
    g.pool = [...picks, ...g.wildcards.splice(0, 12 - picks.length)];
  } else {
    // Once all new names have appeared, only unsold names may return.
    const bought = new Set(g.squads.flat());
    g.pool = [
      ...new Set(g.history.map((x) => x.id).filter((id) => !bought.has(id))),
    ];
    // Bound snapshots across successive passes, retaining each player's latest result.
    const seen = new Set<string>();
    g.history = g.history
      .reverse()
      .filter((x) => !seen.has(x.id) && seen.add(x.id))
      .reverse();
  }
  g.index = 0;
  g.round++;
}
function minCost(ids: string[], count: number) {
  if (count === 0) return 0;
  if (ids.length < count) return Infinity;
  return ids
    .map((id) => roster[id].basePrice)
    .sort((a, b) => a - b)
    .slice(0, count)
    .reduce((sum, p) => sum + p, 0);
}
function canComplete(g: Game, s: Side) {
  return (
    g.cash[s] >= minCost(available(g), Math.max(0, 11 - g.squads[s].length))
  );
}
export function limit(g: Game, s: Side) {
  const needed = Math.max(0, 10 - g.squads[s].length);
  const reserve = minCost(
    available(g).filter((id) => id !== g.pool[g.index]),
    needed,
  );
  return Math.max(0, g.cash[s] - reserve);
}
export function eligible(g: Game, s: Side) {
  return (
    !g.folded[s] &&
    g.squads[s].length < 13 &&
    limit(g, s) >= price(g) + (g.bid ? RAISES[0] : 0)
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
  if (g.squads.every((a) => a.length >= 11)) {
    g.phase = "lineup";
    g.end = now + 60000;
    sides.forEach((s) => auto(g, s));
    return;
  }
  // Continue as long as a short manager can still afford a complete XI.
  if (!sides.some((s) => g.squads[s].length < 11 && canComplete(g, s))) {
    endForfeit(g, [g.squads[0].length < 11, g.squads[1].length < 11]);
    return;
  }
  if (g.index === g.pool.length) refill(g);
  g.phase = "auction";
  g.end = now + 15000;
  if (!sides.some((s) => eligible(g, s))) settle(g, now);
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
  if (g.phase === "auction") {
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
    } else if (
      a.type === "shape" &&
      g.mode === "Football" &&
      typeof a.value === "string" &&
      Object.hasOwn(formations, a.value)
    ) {
      g.shapes[s] = a.value;
      auto(g, s);
    } else if (a.type === "auto") auto(g, s);
    else if (a.type === "ready" && ids.length >= 11) g.ready[s] = true;
    else return state;
    if (g.ready.every(Boolean)) finishPhase(g, now);
  } else if (g.phase === "match" && a.type === "skip") {
    g.ready[s] = true;
    if (g.ready.every(Boolean)) finishPhase(g, now);
  } else if (g.phase === "verdict" && a.type === "rematch") {
    g.ready[s] = true;
    if (g.ready.every(Boolean)) return createGame(g.mode, undefined, now, g.ai);
  } else return state;
  return g;
}
export type { Football, Cricket };
