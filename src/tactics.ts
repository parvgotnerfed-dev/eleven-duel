import {
  average,
  clamp,
  type Cricket,
  type Football,
  type Star,
} from "./types";
// Keep the pitch rows and the ordered XI in a single source of truth.
export const defaultShape = "4-2-1-3";
export const formations = {
  "4-2-1-3": "GK|LB CB CB RB|CDM CM|CAM|LW ST RW",
  "4-3-3": "GK|LB CB CB RB|CDM CM CM|LW ST RW",
  "4-3-3 Attack": "GK|LB CB CB RB|CM CAM CM|LW ST RW",
  "4-2-3-1": "GK|LB CB CB RB|CDM CDM|LW CAM RW|ST",
  "4-1-2-1-2": "GK|LB CB CB RB|CDM|CM CM|CAM|ST ST",
  "4-2-2-2": "GK|LB CB CB RB|CDM CDM|CAM CAM|ST ST",
  "4-3-2-1": "GK|LB CB CB RB|CM CDM CM|CAM CAM|ST",
  "4-4-2": "GK|LB CB CB RB|LM CM CM RM|ST ST",
  "4-4-1-1": "GK|LB CB CB RB|LM CM CM RM|CF|ST",
  "3-5-2": "GK|CB CB CB|LM CDM CM RM|CAM|ST ST",
  "3-4-2-1": "GK|CB CB CB|LM CM CM RM|CAM CAM|ST",
  "3-4-3": "GK|CB CB CB|LM CM CM RM|LW ST RW",
  "5-2-1-2": "GK|LWB CB CB CB RWB|CM CM|CAM|ST ST",
  "5-3-2": "GK|LWB CB CB CB RWB|CM CDM CM|ST ST",
};
export type Shape = keyof typeof formations;
export const slots = (shape: Shape | string[]) =>
  typeof shape === "string" ? formations[shape].split(/[ |]/) : shape;
export function pitchRows(shape: Shape) {
  let i = 0;
  return formations[shape]
    .split("|")
    .map((row) => row.split(" ").map(() => i++))
    .reverse();
}
const alternatives: Record<string, string[]> = {
  LB: ["LB", "LWB"],
  RB: ["RB", "RWB"],
  LWB: ["LWB", "LB"],
  RWB: ["RWB", "RB"],
  CM: ["CM", "CDM", "CAM"],
  CDM: ["CDM", "CM", "CAM"],
  CAM: ["CAM", "CM", "CDM"],
  LM: ["LM", "CM", "CAM"],
  RM: ["RM", "CM", "CAM"],
  ST: ["ST", "CF"],
  CF: ["CF", "ST"],
  LW: ["LW", "CF", "ST"],
  RW: ["RW", "CF", "ST"],
};
export function roleChoices(shape: Shape, roles: string[], index: number) {
  const base = slots(shape)[index];
  if (!base) return [];
  return (alternatives[base] ?? [base]).filter(
    (r) =>
      r === roles[index] ||
      r === "CM" ||
      roles.filter((x) => x === r).length < 2,
  );
}
export const zone = (r: string) =>
  r === "GK" ? "GK" : r.endsWith("B") ? "DEF" : r.endsWith("M") ? "MID" : "FWD";
const adjacent: Record<string, string[]> = {
  LB: ["LWB"],
  RB: ["RWB"],
  LWB: ["LB", "LM"],
  RWB: ["RB", "RM"],
  LM: ["LW", "LWB"],
  RM: ["RW", "RWB"],
  LW: ["LM"],
  RW: ["RM"],
  CF: ["CAM", "ST"],
  ST: ["CF"],
  CAM: ["CF", "CM"],
  CM: ["CDM", "CAM"],
  CDM: ["CM"],
};
export function fit(p: Football, r: string) {
  if (p.preferredRoles.includes(r)) return 1;
  if (p.position === "GK" || r === "GK") return 0.2;
  if (p.preferredRoles.some((role) => adjacent[r]?.includes(role))) return 0.94;
  if (p.preferredRoles.some((role) => zone(role) === zone(r))) return 0.84;
  return p.position === "MID" || zone(r) === "MID" ? 0.65 : 0.5;
}
// Maximum-weight assignment across all starters and substitutes, memoized by occupied seats.
export function arrange(
  players: Star[],
  shape: Shape | string[],
  pitch: Pitch = "Batting Paradise",
): Star[] {
  if ("role" in players[0]) {
    const pool = players as Cricket[];
    const order = (list: Cricket[]) =>
      [...list].sort((a, b) => {
        const value = (x: Cricket) =>
          battingSkill(x) +
          (x.specialty === "Opener" ? 12 : x.specialty === "Finisher" ? -8 : 0);
        return value(b) - value(a);
      });
    let best: Cricket[] = [],
      score = -Infinity;
    function choose(i: number, picked: Cricket[]) {
      if (picked.length === 11) {
        const lineup = order(picked);
        const value = cricketGrade(lineup, pitch).strength;
        if (value > score) {
          score = value;
          best = lineup;
        }
        return;
      }
      if (pool.length - i < 11 - picked.length) return;
      choose(i + 1, [...picked, pool[i]]);
      choose(i + 1, picked);
    }
    choose(0, []);
    return [...best, ...pool.filter((p) => !best.includes(p))];
  }
  const roles = slots(shape),
    pool = players as Football[],
    memo = new Float64Array(1 << pool.length),
    picks = new Uint8Array(memo.length);
  const scores = roles.map((r) => pool.map((p) => p.overall * fit(p, r)));
  function choose(mask: number, i: number): number {
    if (i === 11) return 0;
    if (memo[mask]) return memo[mask];
    let score = -1,
      pick = 0;
    for (let j = 0; j < pool.length; j++) {
      if (mask & (1 << j)) continue;
      const v = scores[i][j] + choose(mask | (1 << j), i + 1);
      if (v > score) {
        score = v;
        pick = j;
      }
    }
    memo[mask] = score;
    picks[mask] = pick;
    return score;
  }
  choose(0, 0);
  let mask = 0;
  const order: Star[] = [];
  while (order.length < 11) {
    const j = picks[mask];
    order.push(pool[j]);
    mask |= 1 << j;
  }
  return [...order, ...pool.filter((_, i) => !(mask & (1 << i)))];
}
export function footballGrade(xi: Football[], shape: Shape | string[]) {
  const roles = slots(shape),
    f = xi.map((p, i) => fit(p, roles[i]));
  const group = (z: string) => xi.filter((_, i) => zone(roles[i]) === z);
  const mid = group("MID"),
    fw = group("FWD");
  let links = 0;
  xi.forEach((p, i) =>
    xi.slice(i + 1).forEach((q) => {
      links +=
        Number(p.nation === q.nation) + Number(p.clubOrEra === q.clubOrEra);
    }),
  );
  const styles = new Set(xi.map((p) => p.playstyle));
  const link = Math.min(3, links * 0.35);
  const press = fw.some((p) => p.workRate === "High");
  const balance =
    mid.some((p) => p.workRate === "High") && mid.some((p) => p.passing >= 85);
  const combo =
    styles.has("Playmaker") &&
    (styles.has("Speedster") || styles.has("Poacher"));
  function metric(z: string, fn: (p: Football, r: string) => number) {
    return average(
      group(z).map(
        (p) =>
          f[xi.indexOf(p)] *
          (0.5 * p.overall + 0.5 * fn(p, roles[xi.indexOf(p)])),
      ),
    );
  }
  const attack =
    metric("FWD", (p, r) =>
      r === "CF"
        ? 0.35 * p.shooting +
          0.3 * p.passing +
          0.25 * p.dribbling +
          0.1 * p.pace
        : 0.55 * p.shooting + 0.25 * p.pace + 0.2 * p.dribbling,
    ) +
    link +
    (combo ? 2 : 0);
  const control =
    metric("MID", (p, r) =>
      r === "CAM"
        ? 0.45 * p.passing + 0.35 * p.dribbling + 0.2 * p.shooting
        : r === "CDM"
          ? 0.45 * p.defending + 0.35 * p.passing + 0.2 * p.physical
          : r === "LM" || r === "RM"
            ? 0.35 * p.passing +
              0.3 * p.dribbling +
              0.25 * p.pace +
              0.1 * p.defending
            : 0.55 * p.passing + 0.25 * p.dribbling + 0.2 * p.defending,
    ) +
    link +
    (balance ? 2 : -3) +
    (press ? 1 : -2);
  const keeper = xi[0].overall * f[0];
  const defense =
    0.72 *
      metric("DEF", (p, r) =>
        r.endsWith("WB")
          ? 0.35 * p.defending +
            0.25 * p.pace +
            0.2 * p.passing +
            0.2 * p.dribbling
          : r === "LB" || r === "RB"
            ? 0.5 * p.defending +
              0.2 * p.pace +
              0.15 * p.passing +
              0.15 * p.physical
            : 0.6 * p.defending + 0.25 * p.physical + 0.15 * p.pace,
      ) +
    0.28 * keeper +
    link +
    (press ? 1 : -2);
  const rating = average(xi.map((p, i) => p.overall * f[i]));
  const strength =
    0.65 * rating +
    0.25 * average([attack, control, defense]) +
    0.1 * Math.min(attack, control, defense);
  const natural = f.filter((x) => x === 1).length;
  return {
    rating,
    strength,
    attack,
    control,
    defense,
    keeper,
    links,
    natural,
    notes: [
      "Position-adjusted XI: " +
        rating.toFixed(1) +
        " · Attack " +
        attack.toFixed(1) +
        " · Midfield " +
        control.toFixed(1) +
        " · Defense " +
        defense.toFixed(1),
      natural + " natural fits · " + links + " club or nation links",
      xi[0].position !== "GK"
        ? "Emergency keeper weakens shot stopping."
        : press
          ? "A hard-working forward leads the press."
          : "A passive front line gives up midfield space.",
      balance
        ? "Work rate and creativity balance midfield."
        : "Midfield lacks a runner or a reliable distributor.",
      ...(combo ? ["Playmaker links up with a direct threat."] : []),
    ],
  };
}
export const pitches = [
  "Batting Paradise",
  "Green Seamer",
  "Dusty Turner",
] as const;
export type Pitch = (typeof pitches)[number];
export const battingSkill = (p: Cricket) =>
  clamp(
    0.42 * p.overall + 0.58 * (p.battingAvg * 1.15 + p.strikeRate * 0.29),
    25,
    99,
  );
export const bowlingSkill = (p: Cricket) =>
  p.bowlingType === "None"
    ? 35
    : clamp(
        0.55 * p.overall + 0.45 * (p.wicketThreat + (8 - p.bowlingEconomy) * 5),
        35,
        99,
      );
export function cricketGrade(xi: Cricket[], pitch: Pitch) {
  const wk = xi.some((p) => p.role === "WK"),
    bowlers = xi.filter((p) => p.bowlingType !== "None");
  const death = bowlers.some((p) => p.specialty === "Death Bowler");
  const mix = xi.slice(0, 5).some((p) => p.battingStyle !== xi[0].battingStyle);
  const favoured = bowlers.filter((p) =>
    pitch === "Dusty Turner"
      ? p.bowlingType === "Spin"
      : pitch === "Green Seamer" && p.bowlingType === "Pace",
  ).length;
  const rating = average(xi.map((p) => p.overall));
  // Seven batting positions and five full bowling allocations count; holes cannot be hidden by one star.
  const batting = average(
    xi
      .slice(0, 7)
      .map(
        (p, i) =>
          battingSkill(p) -
          (i < 3 && p.role === "BOWL" ? 15 : 0) +
          (i < 2 && p.specialty === "Opener"
            ? 3
            : i >= 4 && p.specialty === "Finisher"
              ? 3
              : 0),
      ),
  );
  const bestBowling = bowlers
    .map(bowlingSkill)
    .sort((a, b) => b - a)
    .slice(0, 5);
  while (bestBowling.length < 5) bestBowling.push(35);
  const bowling = average(bestBowling);
  const conditions =
    pitch === "Batting Paradise"
      ? Math.min(3, xi.slice(0, 7).filter((p) => p.strikeRate >= 150).length) *
        0.4
      : Math.min(3, favoured) * 0.4;
  const strength =
    0.5 * rating +
    0.2 * batting +
    0.2 * bowling +
    0.1 * Math.min(batting, bowling) -
    (wk ? 0 : 7) +
    conditions +
    (mix ? 0.35 : 0) +
    (death ? 0.55 : 0);
  return {
    rating,
    batting,
    bowling,
    strength,
    wk,
    bowlers,
    death,
    mix,
    favoured,
    notes: [
      "XI average " +
        rating.toFixed(1) +
        " · Batting " +
        batting.toFixed(1) +
        " · Bowling " +
        bowling.toFixed(1),
      pitch +
        " adds " +
        conditions.toFixed(1) +
        " strength. Left-right variety adds 0.35 and a death specialist adds 0.55 when present.",
      wk
        ? "Specialist keeper behind the stumps."
        : "No keeper. More byes and fewer catches.",
      bowlers.length +
        " bowling options" +
        (bowlers.length < 5 ? " force part-time overs." : "."),
      mix
        ? "Left-right variety in the top five."
        : "One-handed top five makes fields easier to set.",
      death
        ? "Specialist death bowling available."
        : "No death specialist for the last four overs.",
      ...(pitch === "Batting Paradise"
        ? []
        : [favoured + " bowlers suit this surface."]),
    ],
  };
}
