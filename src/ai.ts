import {
  eligible,
  groups,
  limit,
  price,
  role,
  roster,
  squad,
  type Action,
  type Difficulty,
  type Game,
  type Football,
  type Cricket,
} from "./game";
import {
  arrange,
  footballGrade,
  cricketGrade,
  formations,
  battingSkill,
  bowlingSkill,
  type Shape,
} from "./tactics";
import { clamp, random, type Star } from "./types";
import { MAIN_LOTS, SQUAD_CAP, naturalRoles } from "./market";

export const aiDelay = (difficulty: Difficulty) =>
  ({ Easy: 1050, Medium: 750, Hard: 550, Impossible: Infinity })[difficulty];

// Search formations, then improve the actual match grade by swapping in the
// bench or moving a player. Every accepted move must strictly improve it.
function lineup(g: Game): Action {
  const players = squad(g, 1);
  const grade = (order: Star[], shape: Shape) =>
    g.mode === "Football"
      ? footballGrade(order.slice(0, 11) as Football[], shape).strength
      : cricketGrade(order.slice(0, 11) as Cricket[], g.pitch).strength;
  let best = grade(players, g.shapes[1]),
    move: Action = { type: "ready" };
  if (g.ai === "Easy") return move;
  if (g.mode === "Football" && g.ai === "Hard") {
    for (const shape of Object.keys(formations) as Shape[]) {
      if (shape === g.shapes[1]) continue;
      const v = grade(arrange(players, shape), shape);
      if (v > best + 0.001) {
        best = v;
        move = { type: "shape", value: shape };
      }
    }
  }
  if (g.ai === "Hard") {
    for (let a = 0; a < 11; a++)
      for (let b = a + 1; b < players.length; b++) {
        const alt = [...players];
        [alt[a], alt[b]] = [alt[b], alt[a]];
        const v = grade(alt, g.shapes[1]);
        if (v > best + 0.001) {
          best = v;
          move = { type: "swap", a, b };
        }
      }
  }
  return move;
}

function value(g: Game, p: Star) {
  const hard = g.ai === "Hard",
    easy = g.ai === "Easy";
  const mine = squad(g, 1),
    remaining = MAIN_LOTS - g.mainLot + 1;
  const shortage = Math.max(0, 11 - mine.length);
  const urgent =
    shortage > 0 && (g.recallsStarted || remaining <= shortage + 2);
  const open = groups(g, 1).flatMap((l) => l.open);
  const fits = naturalRoles(p).some((r) => open.includes(r));
  const same = mine.filter((q) => role(q) === role(p));
  const upgrade = p.overall - Math.min(...same.map((q) => q.overall), 99);
  const rng = random((g.seed ^ Math.imul(g.index + 1, 0x9e3779b9)) >>> 0);
  const keeper = role(p) === "GK" || role(p) === "WK";
  const rngValue = rng();
  if (!urgent && easy && rngValue < 0.23) return 0;
  if (!urgent && !fits && ((keeper && same.length > 0) || upgrade < 2) && !easy)
    return 0;
  if (!urgent && mine.length >= 11 && !fits && upgrade < 3) return 0;
  let quality = p.overall;
  if (hard) {
    if ("position" in p) {
      const links = (mine as Football[]).filter(
        (q) => q.clubOrEra === p.clubOrEra || q.nation === p.nation,
      ).length;
      quality += Math.min(2, links * 0.7) + (p.workRate === "High" ? 0.7 : 0);
    } else {
      const suited =
        (g.pitch === "Green Seamer" && p.bowlingType === "Pace") ||
        (g.pitch === "Dusty Turner" && p.bowlingType === "Spin") ||
        (g.pitch === "Batting Paradise" && p.strikeRate >= 150);
      const skill =
        p.role === "BOWL"
          ? bowlingSkill(p)
          : p.role === "AR"
            ? (battingSkill(p) + bowlingSkill(p)) / 2
            : battingSkill(p);
      quality = 0.72 * p.overall + 0.28 * skill + (suited ? 1.8 : 0);
      if (
        p.specialty === "Death Bowler" &&
        !(mine as Cricket[]).some((q) => q.specialty === p.specialty)
      )
        quality += 2;
    }
  }
  const pace = g.cash[1] / Math.max(1, shortage);
  if (g.stage === "Transfers" && shortage > 0 && fits)
    return Math.min(
      limit(g, 1),
      Math.max(g.opening ?? p.basePrice, pace * 1.25),
    );
  const middle = g.mode === "Football" ? 88 : 85;
  const noise = (rng() - 0.5) * (easy ? 100 : hard ? 10 : 44);
  const premium = quality - middle;
  if (
    !urgent &&
    hard &&
    !keeper &&
    premium < (g.round === 3 ? -2 : g.mode === "Cricket" ? 3.5 : 1.5) &&
    remaining > shortage + 2
  )
    return 0;
  // Do not pay starter prices for a small upgrade. A rival unable to bid
  // cannot be driven up. Avoid burning cash on an uncontested purchase.
  if (!urgent && hard && !fits && g.round !== 3 && upgrade < 6) return 0;
  if (!hard && !easy && !urgent && rngValue < 0.1) return 0;
  const need = fits
    ? 1
    : easy
      ? 0.89
      : mine.length >= 11
        ? clamp(0.25 + upgrade / 13, 0.25, 1)
        : 0.48;

  let cap = (125 + premium * (easy ? 3 : hard ? 9 : 6) + noise) * need;
  // A missing wicketkeeper carries a seven-point team penalty.
  if (hard && fits && role(p) === "WK") cap = Math.max(cap, pace * 1.15);
  if (hard && fits && g.round === 3) cap = Math.max(cap, pace * 0.86);
  if (hard && fits && g.cash[0] < g.cash[1] * 0.72) cap += 15;
  if (urgent) cap = Math.max(cap, pace * (fits ? 1.5 : 1));
  if (hard && fits && shortage === 1 && g.round === 3 && remaining <= 3)
    cap = g.cash[1];
  return Math.min(limit(g, 1), pace * (urgent ? 1.65 : 1.53), cap);
}
export function aiMove(g: Game): Action | null {
  if (!g.ai || g.challenge) return null;
  if (g.phase === "lineup" && !g.ready[1]) return lineup(g);
  if (!eligible(g, 1)) return null;
  const p = roster[g.pool[g.index]],
    cap = value(g, p);
  const cur = price(g);
  const min = g.bid ? 10 : 0;
  if (cur + min > cap) return { type: "pass" };
  if (g.ai === "Hard" && !g.folded[0] && g.squads[0].length < SQUAD_CAP) {
    const room = Math.min(cap - cur, limit(g, 0) - cur);
    if (room >= 90) return { type: "bid", add: 50 };
    if (room >= 45) return { type: "bid", add: 25 };
  }
  return { type: "bid", add: min };
}
