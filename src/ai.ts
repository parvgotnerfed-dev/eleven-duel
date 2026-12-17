import {
  eligible,
  limit,
  price,
  role,
  roster,
  squad,
  xi,
  type Action,
  type Difficulty,
  type Game,
  type Football,
  type Cricket,
} from "./game";
import {
  arrange,
  fit,
  footballGrade,
  cricketGrade,
  formations,
  slots,
  battingSkill,
  bowlingSkill,
  type Shape,
} from "./tactics";
import { random } from "./types";

export const aiDelay = (difficulty: Difficulty) =>
  ({ Easy: 1250, Medium: 850, Hard: 550 })[difficulty];

export function aiMove(g: Game): Action | null {
  if (!g.ai) return null;
  const level = g.ai;
  if (g.phase === "lineup" && !g.ready[1]) {
    if (g.mode === "Football" && level === "Hard") {
      const players = squad(g, 1);
      let shape = g.shapes[1];
      let best = footballGrade(xi(g, 1) as Football[], shape).strength;
      for (const candidate of Object.keys(formations) as Shape[]) {
        const lineup = arrange(players, candidate).slice(0, 11) as Football[];
        const strength = footballGrade(lineup, candidate).strength;
        if (strength > best + 0.01) {
          shape = candidate;
          best = strength;
        }
      }
      if (shape !== g.shapes[1]) return { type: "shape", value: shape };
    }
    if (g.mode === "Cricket" && level === "Hard") {
      const order = squad(g, 1) as Cricket[];
      let best = cricketGrade(order.slice(0, 11), g.pitch).strength;
      let move: Action | null = null;
      for (let a = 0; a < 11; a++) {
        for (let b = a + 1; b < order.length; b++) {
          const candidate = [...order];
          [candidate[a], candidate[b]] = [candidate[b], candidate[a]];
          const strength = cricketGrade(
            candidate.slice(0, 11),
            g.pitch,
          ).strength;
          if (strength > best + 0.1) {
            best = strength;
            move = { type: "swap", a, b };
          }
        }
      }
      if (move) return move;
    }
    return { type: "ready" };
  }
  if (g.phase !== "auction" || g.leader === 1 || !eligible(g, 1)) return null;

  const p = roster[g.pool[g.index]];
  const mine = squad(g, 1);
  const missing = Math.max(0, 11 - mine.length);
  const remaining = g.pool.length - g.index;
  const rng = random(
    (g.seed ^
      Math.imul(g.index + 1, 0x9e3779b9) ^
      Math.imul(g.round - 1, 0x85ebca6b)) >>>
      0,
  );
  const roll = rng();
  const count = mine.filter((q) => role(q) === role(p)).length;
  const desired: Record<string, number> =
    g.mode === "Football"
      ? { GK: 1, DEF: 4, MID: 3, FWD: 3 }
      : { WK: 1, BAT: 4, AR: 2, BOWL: 4 };
  const need = count < desired[role(p)];
  const keeper = ["GK", "WK"].includes(role(p));
  const scarce = g.pool
    .slice(g.index + 1)
    .filter((id) => role(roster[id]) === role(p)).length;
  const urgent = missing > 0 && (g.round > 1 || remaining <= missing * 2 + 2);
  const essential = keeper && count === 0;
  const pacing = g.cash[1] / Math.max(1, missing);
  let rating = p.overall;
  let bonus = need ? 20 : -35;
  if (level === "Hard") {
    if ("position" in p) {
      const natural = slots(g.shapes[1]).filter((r) => fit(p, r) >= 0.93);
      const uncovered = natural.filter(
        (r) => !mine.some((q) => "position" in q && fit(q, r) >= 0.93),
      );
      bonus += uncovered.length ? 20 : -8;
    } else {
      const batting = mine.filter(
        (q) => "role" in q && q.role !== "BOWL",
      ).length;
      const bowling = mine.filter(
        (q) => "bowlingType" in q && q.bowlingType !== "None",
      ).length;
      if (p.role !== "BOWL" && batting < 6) bonus += 14;
      if (p.bowlingType !== "None" && bowling < 5) bonus += 20;
      rating =
        0.78 * p.overall +
        0.22 *
          (p.role === "BOWL" ? bowlingSkill(p) : battingSkill(p as Cricket));
    }
  }
  if (essential) bonus += scarce <= 1 ? 75 : 35;
  // Stronger managers wait for better role fits when there are enough lots left.
  if (
    level === "Hard" &&
    missing &&
    !urgent &&
    !essential &&
    remaining > missing * 2.35 &&
    scarce > desired[role(p)] - count &&
    p.overall < (g.mode === "Cricket" ? 92 : 90)
  )
    return { type: "pass" };
  if (
    level === "Hard" &&
    missing &&
    !urgent &&
    !need &&
    !essential &&
    remaining > missing * 2
  )
    return { type: "pass" };
  if (keeper && count >= 1 && !urgent) return { type: "pass" };
  if (
    !missing &&
    (level === "Easy" ||
      (!need &&
        p.overall <=
          Math.min(
            ...mine.filter((q) => role(q) === role(p)).map((q) => q.overall),
          )))
  )
    return { type: "pass" };

  // All levels obey the same auction rules. Difficulty changes valuations, role awareness and pacing.
  const noise =
    (roll - 0.5) * (level === "Easy" ? 100 : level === "Medium" ? 45 : 16);
  const value =
    80 +
    (rating - 82) * (level === "Hard" ? 7 : level === "Medium" ? 5 : 2.5) +
    bonus * (level === "Easy" ? 0.5 : 1) +
    noise;
  const spendingCap =
    pacing * (urgent ? 1.45 : essential ? 1.7 : level === "Hard" ? 1.32 : 1.15);
  const cap = Math.min(
    limit(g, 1),
    Math.max(p.basePrice, Math.min(spendingCap, value + (urgent ? 55 : 0))),
  );
  const add = g.bid ? 10 : 0;
  if (
    !urgent &&
    !essential &&
    missing > 0 &&
    !need &&
    roll < (level === "Easy" ? 0.35 : 0.8)
  )
    return { type: "pass" };
  if (!urgent && !essential && level === "Easy" && roll < 0.18)
    return { type: "pass" };
  if (price(g) + add <= cap) {
    // Hard sometimes makes a decisive raise on high value targets; no extra money or special auction privileges.
    if (level === "Hard" && g.bid && roll > 0.96 && price(g) + 25 <= cap)
      return { type: "bid", add: 25 };
    return { type: "bid", add };
  }
  return { type: "pass" };
}
