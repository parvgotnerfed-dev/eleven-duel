import { roster } from "./market";
import {
  defaultShape,
  cricketGrade,
  footballGrade,
  type Pitch,
} from "./tactics";
import type { Mode, Football, Cricket, Star } from "./types";

// Impossible is an open-price auction. A rival may only top the offer by one chip.
// The same XI grades and precision decide the match and every terminal in the tree.
export const chip = 50;
const bank = 30;
export type Board = {
  mode: Mode;
  pitch: Pitch;
  pool: string[];
  positions: number[];
  alternates: string[];
};
export type Review = {
  offer: number;
  taken: boolean;
  low: number;
  high: number;
  correct: boolean;
};
export type Challenge = { node: number; initial: number; review: Review[] };
type State = Board & { cash: [number, number] };
const unreachable = 10000;
let cache: { key: string; need: Int16Array[] } | undefined;
function solve(g: Board) {
  const key = [g.pitch, ...g.pool, ...g.positions, ...g.alternates].join(",");
  if (cache?.key === key) return cache.need;
  // need[node][b] is the least human bankroll that guarantees a strict win
  // from this point against b rival chips. Left = keep, right = outbid.
  const need = Array.from({ length: 4096 }, () => new Int16Array(bank + 1));
  const home: Star[] = [],
    away: Star[] = [];
  const score = (xi: Star[]) =>
    Number(
      (g.mode === "Football"
        ? footballGrade(xi as Football[], defaultShape)
        : cricketGrade(xi as Cricket[], g.pitch)
      ).strength.toFixed(9),
    );
  function visit(i: number, k: number) {
    if (i === 11) {
      if (score(home) <= score(away)) need[k].fill(unreachable);
      return;
    }
    const seat = g.positions[i],
      p = roster[g.pool[i]],
      q = roster[g.alternates[i]];
    home[seat] = p;
    away[seat] = q;
    visit(i + 1, 2 * k);
    home[seat] = q;
    away[seat] = p;
    visit(i + 1, 2 * k + 1);
    const keep = need[2 * k],
      lose = need[2 * k + 1];
    for (let b = 0; b <= bank; b++) {
      // Matching b forces a pass. Smaller offers must survive either response.
      let best = Math.min(unreachable, keep[b] + b);
      for (let x = 0; x < b; x++)
        best = Math.min(best, Math.max(keep[b] + x, lose[b - x - 1]));
      need[k][b] = best;
    }
  }
  visit(0, 1);
  cache = { key, need };
  return need;
}
export function startingChips(g: Board) {
  return solve(g)[1][bank];
}
export function counter(g: State, run: Challenge, offer: number): Review {
  const [a, b] = g.cash.map((v) => v / chip),
    x = offer / chip;
  const k = run.node,
    need = solve(g);
  const high = a - need[2 * k][b];
  let low = 0;
  while (low < b && need[2 * k + 1][b - low - 1] > a) low++;
  // Choose the branch that leaves the smaller margin for error. An impossible
  // branch is a forced defence even if the human has all their money left.
  const keepSlack = high - x;
  const takeSlack = x < b ? a - need[2 * k + 1][b - x - 1] : Infinity;
  const taken = takeSlack <= keepSlack;
  return {
    offer,
    taken,
    low: low * chip,
    high: high * chip,
    correct: x >= low && x <= high,
  };
}
