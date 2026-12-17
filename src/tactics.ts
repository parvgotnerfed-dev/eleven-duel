import { average, type Cricket, type Football, type Star } from "./types";
export const formations = {
  "4-3-3": "GK LB CB CB RB CDM CM CM LW ST RW",
  "4-2-3-1": "GK LB CB CB RB CDM CDM LW CAM RW ST",
  "3-5-2": "GK CB CB CB LM CDM CM CAM RM ST ST",
  "4-4-2": "GK LB CB CB RB LM CM CM RM ST ST",
};
export type Shape = keyof typeof formations;
export const slots = (shape: Shape) => formations[shape].split(" ");
export const zone = (r: string) =>
  r === "GK" ? "GK" : r.endsWith("B") ? "DEF" : r.endsWith("M") ? "MID" : "FWD";
export function fit(p: Football, r: string) {
  if (p.preferredRoles.includes(r)) return 1;
  if (p.position === "GK" || r === "GK") return 0.35;
  if (
    (r === "LM" && p.preferredRoles.includes("LW")) ||
    (r === "RM" && p.preferredRoles.includes("RW"))
  )
    return 0.97;
  if (p.position === zone(r)) return 0.92;
  return p.position === "MID" || zone(r) === "MID" ? 0.82 : 0.7;
}
// Maximum-weight assignment across all starters and substitutes, memoized by occupied seats.
export function arrange(players: Star[], shape: Shape): Star[] {
  if ("role" in players[0])
    return [...(players as Cricket[])].sort((a, b) => {
      const value = (x: Cricket) =>
        x.battingAvg * 2 +
        x.strikeRate * 0.2 +
        (x.specialty === "Opener" ? 60 : x.specialty === "Finisher" ? -25 : 0);
      return value(b) - value(a);
    });
  const roles = slots(shape),
    pool = players as Football[],
    memo = new Map<number, { score: number; pick: number }>();
  function choose(mask: number, i: number): number {
    if (i === 11) return 0;
    if (memo.has(mask)) return memo.get(mask)!.score;
    let score = -1,
      pick = 0;
    pool.forEach((p, j) => {
      if (mask & (1 << j)) return;
      const v = p.overall * fit(p, roles[i]) + choose(mask | (1 << j), i + 1);
      if (v > score) {
        score = v;
        pick = j;
      }
    });
    memo.set(mask, { score, pick });
    return score;
  }
  choose(0, 0);
  let mask = 0;
  const order: Star[] = [];
  while (order.length < 11) {
    const j = memo.get(mask)!.pick;
    order.push(pool[j]);
    mask |= 1 << j;
  }
  return [...order, ...pool.filter((_, i) => !(mask & (1 << i)))];
}
export function footballGrade(xi: Football[], shape: Shape) {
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
  const link = Math.min(6, links * 0.7);
  const press = fw.some((p) => p.workRate === "High");
  const balance =
    mid.some((p) => p.workRate === "High") && mid.some((p) => p.passing >= 85);
  const combo =
    styles.has("Playmaker") &&
    (styles.has("Speedster") || styles.has("Poacher"));
  function metric(z: string, fn: (p: Football) => number) {
    return average(
      group(z).map((p) => f[xi.indexOf(p)] * (0.5 * p.overall + 0.5 * fn(p))),
    );
  }
  const attack =
    metric(
      "FWD",
      (p) => 0.55 * p.shooting + 0.25 * p.pace + 0.2 * p.dribbling,
    ) +
    link +
    (combo ? 4 : 0);
  const control =
    metric(
      "MID",
      (p) => 0.55 * p.passing + 0.25 * p.dribbling + 0.2 * p.defending,
    ) +
    link +
    (balance ? 4 : -4) +
    (press ? 1 : -4);
  const keeper = xi[0].overall * f[0];
  const defense =
    0.72 *
      metric(
        "DEF",
        (p) => 0.6 * p.defending + 0.25 * p.physical + 0.15 * p.pace,
      ) +
    0.28 * keeper +
    link +
    (press ? 2 : -3);
  const natural = f.filter((x) => x === 1).length;
  return {
    attack,
    control,
    defense,
    keeper,
    links,
    natural,
    notes: [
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
  return {
    wk,
    bowlers,
    death,
    mix,
    favoured,
    notes: [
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
