import {
  footballGrade,
  cricketGrade,
  battingSkill,
  bowlingSkill,
  fit,
  zone,
} from "./tactics";
import {
  teamSlots,
  xi,
  manager,
  type Game,
  type Football,
  type Cricket,
} from "./game";
import {
  random,
  range,
  other,
  sides,
  clamp,
  type Pair,
  type Side,
} from "./types";
export interface Moment {
  time: number;
  label: string;
  score: Pair<string>;
  text: string;
  side?: Side;
  big?: boolean;
  balls?: string[];
  milestones?: string[];
  save?: boolean;
}
export interface Innings {
  side: Side;
  runs: number;
  wickets: number;
  balls: number;
  extras: number;
  bat: Bat[];
  bowl: Bowl[];
}
type Bat = {
  name: string;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  out: string;
};
type Bowl = { name: string; runs: number; balls: number; wickets: number };
export interface Result {
  events: Moment[];
  scores: Pair<string>;
  winner: Side | null;
  strengths?: Pair<string>;
  headline: string;
  star: string;
  notes: Pair<string[]>;
  stats: [string, string, string][];
  report: string;
  innings?: Innings[];
}
export const overs = (n: number) =>
  Math.floor(n / 6) + (n % 6 ? "." + (n % 6) : "");
// Resolve the match before generating any highlights. Ignore floating-point
// noise, then use enough precision to make even a narrow win visible.
function decision(grades: { strength: number }[]) {
  const [a, b] = grades.map((g) => Number(g.strength.toFixed(9)));
  const winner: Side | null = a === b ? null : a > b ? 0 : 1;
  let digits = 1;
  while (
    winner !== null &&
    digits < 9 &&
    a.toFixed(digits) === b.toFixed(digits)
  )
    digits++;
  const strengths: Pair<string> = [a.toFixed(digits), b.toFixed(digits)];
  return { winner, strengths };
}
export const simulate = (g: Game): Result => {
  if (g.forfeit || g.squads.some((s) => s.length < 11)) {
    const failed = g.forfeit ?? g.squads.map((s) => s.length < 11);
    const winner = failed[0] === failed[1] ? null : failed[0] ? 1 : 0;
    const headline =
      winner === null
        ? "Both managers disqualified"
        : manager(g, winner) +
          (g.ai && winner === 0 ? " win by forfeit" : " wins by forfeit");
    const report = sides
      .filter((s) => failed[s])
      .map(
        (s) =>
          manager(g, s) +
          (g.squads[s].length < 11
            ? " failed to buy 11 players."
            : " did not lock their XI in time."),
      )
      .join(" ");
    const scores: Pair<string> = ["—", "—"];
    return {
      winner,
      headline,
      report,
      scores,
      star: "—",
      notes: [[], []],
      stats: [
        [
          "Players bought",
          String(g.squads[0].length),
          String(g.squads[1].length),
        ],
      ],
      events: [{ time: 1, label: "Forfeit", score: scores, text: report }],
    };
  }
  return g.mode === "Football" ? football(g) : cricket(g);
};
function football(g: Game): Result {
  const rand = random(g.seed ^ 0xbadcafe),
    teams = sides.map((s) => xi(g, s) as Football[]);
  const grades = sides.map((s) => footballGrade(teams[s], teamSlots(g, s)));
  const { winner, strengths } = decision(grades);
  // Schedule scoring plays up front. All other attempts miss or are saved.
  const gap = Math.abs(grades[0].strength - grades[1].strength);
  const level = Math.floor((rand() * rand() * 4) / (1 + gap / 14));
  const marginGoals = 1 + Math.min(5, Math.floor(gap / 6 + rand() * 1.3));
  const minutes = range(90)
    .map((i) => i + 1)
    .filter((m) => m !== 45);
  const scoring = new Map<number, Side>();
  for (const s of sides) {
    const count = level + (winner === s ? marginGoals : 0);
    for (let i = 0; i < count; i++) {
      const [minute] = minutes.splice(Math.floor(rand() * minutes.length), 1);
      scoring.set(minute, s);
    }
  }
  const possession = Math.round(
    clamp(
      50 +
        (grades[0].strength - grades[1].strength) * 0.65 +
        (grades[0].control - grades[1].control) * 0.25,
      25,
      75,
    ),
  );
  const scorers = new Map<string, number>();
  const goals = [0, 0],
    shots = [0, 0],
    target = [0, 0],
    xg = [0, 0],
    saves = [0, 0];
  const score = (): Pair<string> => [String(goals[0]), String(goals[1])];
  const events: Moment[] = [
    {
      time: 0,
      label: "0′",
      score: score(),
      text: "Kick-off. Both teams push up to contest midfield.",
    },
  ];
  const points = new Map<string, number>();
  function credit(name: string, v: number) {
    points.set(name, (points.get(name) || 0) + v);
  }
  for (let minute = 1; minute <= 90; minute++) {
    const goal = scoring.get(minute);
    const side: Side = goal ?? (rand() * 100 < possession ? 0 : 1),
      opp = other(side);
    const us = grades[side],
      them = grades[opp],
      edge =
        0.75 * (us.strength - them.strength) +
        0.25 * (us.attack - them.defense);
    const record = (text: string, big = false) =>
      events.push({
        time: minute / 90,
        label: minute + "′",
        text,
        score: score(),
        side,
        big,
      });
    if (minute === 45) record("Half-time. The managers regroup.");
    if (goal === undefined && rand() > clamp(0.255 + edge * 0.009, 0.06, 0.55))
      continue;
    const roles = teamSlots(g, side),
      players = teams[side];
    function pick(assist: boolean, except?: Football) {
      const weights = players.map((p, i) => {
        const z = zone(roles[i]);
        const weight =
          roles[i] === "CAM"
            ? assist
              ? 9
              : 6
            : roles[i] === "CF"
              ? assist
                ? 6
                : 8
              : assist
                ? z === "MID"
                  ? 6
                  : z === "DEF"
                    ? 2
                    : 3
                : z === "FWD"
                  ? 10
                  : z === "MID"
                    ? 3
                    : 1;
        return i === 0 || p === except
          ? 0
          : weight * fit(p, roles[i]) * (assist ? p.passing : p.shooting) ** 2;
      });
      let v = rand() * weights.reduce((a, b) => a + b, 0);
      return players[weights.findIndex((w) => (v -= w) < 0)];
    }
    const shooter = pick(false),
      creator = pick(true, shooter);
    const chance = clamp(
      0.105 +
        edge * 0.006 +
        (creator.passing - 80) * 0.0007 +
        (rand() - 0.5) * 0.19,
      0.025,
      0.44,
    );
    xg[side] += chance;
    shots[side]++;
    const accuracy = clamp(
      0.38 + (shooter.shooting - 83) * 0.006 + edge * 0.003,
      0.21,
      0.7,
    );
    if (goal === undefined && rand() > accuracy) {
      record(
        shooter.name +
          (rand() < 0.5 ? " curls just wide." : " heads over the crossbar."),
      );
      continue;
    }
    target[side]++;
    if (goal !== undefined) {
      goals[side]++;
      const total = (scorers.get(shooter.id) ?? 0) + 1;
      scorers.set(shooter.id, total);
      credit(shooter.name, 5);
      credit(creator.name, 3);
      record(
        "GOAL! " + shooter.name + " finishes from " + creator.name + "’s pass.",
        true,
      );
      if (total === 3)
        events.at(-1)!.milestones = [shooter.name + " · Hat-trick!"];
    } else {
      const keeper = teams[opp][0].name;
      saves[opp]++;
      credit(keeper, 1.2);
      record(keeper + " saves from " + shooter.name + "!");
      events.at(-1)!.save = true;
    }
  }
  const best = winner ?? (xg[0] >= xg[1] ? 0 : 1),
    rival = other(best);
  const margin = Math.abs(grades[0].control - grades[1].control);
  const analysis =
    grades[best].control >= grades[rival].control && margin > 2
      ? "Midfield control gave " + manager(g, best) + " more of the ball. "
      : grades[best].defense > grades[rival].attack
        ? manager(g, best) +
          "’s back line matched up well against the opposing attack. "
        : manager(g, best) +
          " created " +
          shots[best] +
          " shots with " +
          grades[best].natural +
          " natural fits in the XI. ";
  const report =
    winner === null
      ? "Neither side found a winner in 90 minutes. "
      : manager(g, best) +
        " scored " +
        goals[best] +
        " from " +
        xg[best].toFixed(2) +
        " xG. ";
  return {
    events,
    winner,
    strengths,
    headline:
      winner === null
        ? "Full-time draw"
        : manager(g, winner) + (g.ai && winner === 0 ? " win" : " wins"),
    scores: score(),
    star:
      [...points].sort((a, b) => b[1] - a[1])[0]?.[0] ?? teams[best][6].name,
    report:
      report +
      analysis +
      (winner !== null && xg[best] < xg[rival]
        ? "Finishing and goalkeeping overturned the chance deficit."
        : manager(g, best) +
          " put " +
          target[best] +
          " shots on target and made " +
          saves[best] +
          " saves."),
    stats: [
      ["Possession", possession + "%", 100 - possession + "%"],
      ["Expected goals", xg[0].toFixed(2), xg[1].toFixed(2)],
      ["Shots", String(shots[0]), String(shots[1])],
      ["On target", String(target[0]), String(target[1])],
      ["Saves", String(saves[0]), String(saves[1])],
      ["XI rating", ...grades.map((x) => x.rating.toFixed(1))] as [
        string,
        string,
        string,
      ],
      ["Team strength", ...strengths],
      ["Natural fits", ...grades.map((x) => String(x.natural))] as [
        string,
        string,
        string,
      ],
    ],
    notes: [grades[0].notes, grades[1].notes],
  };
}
function cricket(g: Game): Result {
  const rand = random(g.seed ^ 0xaced),
    teams = sides.map((s) => xi(g, s) as Cricket[]);
  const grades = sides.map((s) => cricketGrade(teams[s], g.pitch));
  const { winner, strengths } = decision(grades);
  const first = g.pitch === "Green Seamer" ? other(g.toss) : g.toss;
  const scores: Pair<string> = ["—", "—"],
    innings: Innings[] = [],
    points = new Map<string, number>();
  const toss =
    manager(g, g.toss) +
    " won the toss and chose to " +
    (first === g.toss ? "bat" : "bowl") +
    ".";
  const events: Moment[] = [
    {
      time: 0,
      label: "Toss",
      text: g.pitch + " · " + toss,
      score: [...scores],
    },
  ];
  const credit = (name: string, v: number) =>
    points.set(name, (points.get(name) || 0) + v);
  for (const side of [first, other(first)]) {
    const bat = teams[side],
      opp = other(side),
      field = teams[opp],
      def = grades[opp];
    const card: Innings = {
      side,
      runs: 0,
      wickets: 0,
      balls: 0,
      extras: 0,
      bat: bat.map((p) => ({
        name: p.name,
        runs: 0,
        balls: 0,
        fours: 0,
        sixes: 0,
        out: "",
      })),
      bowl: field.map((p) => ({ name: p.name, balls: 0, runs: 0, wickets: 0 })),
    };
    const target = innings.length ? innings[0].runs + 1 : Infinity;
    // A chase can always reach two runs per remaining ball. Keep the first
    // innings within that reach when a win or tie is required for the chase.
    const [minimum, maximum] =
      innings.length === 0
        ? winner === side
          ? [1, Infinity]
          : [0, winner === null ? 240 : 239]
        : winner === side
          ? [target, Infinity]
          : winner === null
            ? [target - 1, target - 1]
            : [0, target - 2];
    let striker = 0,
      partner = 1,
      last = -1;
    const active = () => card.wickets < 10 && card.runs < target;
    for (let over = 0; over < 20 && active(); over++) {
      const power = over < 6,
        death = over >= 16;
      const boost = (p: Cricket) =>
        Number(
          (g.pitch === "Green Seamer" && p.bowlingType === "Pace") ||
            (g.pitch === "Dusty Turner" && p.bowlingType === "Spin"),
        ) *
          9 +
        (death && p.specialty === "Death Bowler"
          ? 12
          : power && p.specialty === "Powerplay Swing"
            ? 9
            : 0);
      // Reserve specialist overs and rotate, never allowing consecutive overs or more than four.
      const order = range(11)
        .filter((i) => i !== last && card.bowl[i].balls < 24)
        .map((i) => {
          const p = field[i];
          return {
            i,
            v:
              bowlingSkill(p) +
              boost(p) * 0.5 -
              card.bowl[i].balls * 0.48 +
              rand() * 5 -
              (!death &&
              p.specialty === "Death Bowler" &&
              card.bowl[i].balls >= 12
                ? 22
                : 0),
          };
        })
        .sort((a, b) => b.v - a.v);
      last = order[0].i;
      const bowler = field[last],
        fig = card.bowl[last];
      const outcomes: string[] = [],
        milestones: string[] = [],
        highlights: string[] = [];
      for (let ball = 0; ball < 6 && active(); ball++) {
        const p = bat[striker],
          line = card.bat[striker];
        const clutch =
          death || target - card.runs < 20 ? (p.clutchRating - 88) * 0.55 : 0;
        const skill = bowlingSkill(bowler) + boost(bowler) * 0.45;
        const rhythm =
          (power && p.specialty === "Opener" ? 4 : 0) +
          (death && p.specialty === "Finisher" ? 6 : 0) +
          (grades[side].mix ? 1 : -2) +
          clutch * 0.35;
        const pressure =
          target !== Infinity &&
          (target - card.runs) / (120 - card.balls) > 1.7;
        // Team XI strength dominates; individual matchups and phase tactics provide smaller variation.
        const teamEdge = grades[side].strength - def.strength;
        const matchup = grades[side].batting - def.bowling;
        const individual = battingSkill(p) - skill;
        const edge =
          2.3 * teamEdge +
          0.6 * matchup +
          0.3 * individual +
          rhythm +
          (power ? 4 : death ? 10 : 0) +
          (g.pitch === "Batting Paradise" ? 7 : 0) +
          (death && !def.death ? 5 : 0) +
          (pressure ? 5 : 0);
        const risk = clamp(
          0.047 -
            teamEdge * 0.0015 -
            matchup * 0.00065 -
            individual * 0.00055 -
            rhythm * 0.0006 +
            (death ? 0.023 : 0) +
            (pressure ? 0.017 : 0) -
            (def.wk ? 0 : 0.007),
          0.008,
          0.17,
        );
        line.balls++;
        fig.balls++;
        card.balls++;
        // Keep each proposed delivery compatible with the decided result.
        // Never patch totals afterwards: every run must be on the scorecard.
        const ballsLeft = 120 - card.balls;
        const required = Math.max(0, minimum - card.runs - 2 * ballsLeft);
        // Spread a capped chase over the innings instead of hitting the
        // ceiling early and finishing with a long string of dot balls.
        const reserved = Number.isFinite(maximum)
          ? Math.floor((maximum * ballsLeft) / 180)
          : 0;
        const room = maximum - reserved - card.runs;
        const canLoseWicket =
          required === 0 && (card.wickets < 9 || card.runs >= minimum);
        if (canLoseWicket && rand() < risk) {
          card.wickets++;
          fig.wickets++;
          if (fig.wickets === 5)
            milestones.push(bowler.name + " · Five wickets!");
          line.out = "b " + bowler.name;
          outcomes.push("W");
          credit(bowler.name, 26);
          highlights.push(
            bowler.name + " bowls " + p.name + " for " + line.runs + ".",
          );
          striker = card.wickets + 1;
        } else {
          const v = rand(),
            six = clamp(0.058 + edge * 0.00155, 0.006, 0.21),
            four = clamp(0.126 + edge * 0.002, 0.035, 0.29);
          const bye = !def.wk && required <= 1 && room >= 1 && rand() < 0.044;
          const proposed = bye
            ? 1
            : v < six
              ? 6
              : v < six + four
                ? 4
                : v < six + four + 0.085
                  ? 2
                  : v < six + four + 0.47
                    ? 1
                    : 0;
          // No invented threes or fives when a boundary would exceed the cap.
          const runs =
            proposed > room
              ? room >= 4
                ? 4
                : Math.min(room, 2)
              : Math.max(required, proposed);
          if (bye) card.extras++;
          else {
            line.runs += runs;
            if (
              Math.floor(line.runs / 50) > Math.floor((line.runs - runs) / 50)
            )
              milestones.push(
                p.name + " · " + Math.floor(line.runs / 50) * 50 + " runs!",
              );
            fig.runs += runs;
            credit(p.name, runs + (runs === 6 ? 1 : 0) - 0.18);
            if (runs === 6) line.sixes++;
            if (runs === 4) line.fours++;
          }
          card.runs += runs;
          if (Math.floor(card.runs / 50) > Math.floor((card.runs - runs) / 50))
            milestones.push(
              manager(g, side) + " · Team " + Math.floor(card.runs / 50) * 50,
            );
          outcomes.push(bye ? "1b" : String(runs));
          if (runs % 2) [striker, partner] = [partner, striker];
        }
      }
      [striker, partner] = [partner, striker];
      scores[side] = card.runs + "/" + card.wickets;
      events.push({
        side,
        time: (innings.length * 120 + card.balls) / 240,
        score: [...scores],
        label: overs(card.balls) + " ov",
        balls: outcomes,
        milestones,
        text:
          bowler.name +
          "  ·  " +
          outcomes.join("  ") +
          "  " +
          highlights.join(" ") +
          (target !== Infinity && active() && card.balls < 120
            ? " Need " +
              (target - card.runs) +
              " off " +
              (120 - card.balls) +
              "."
            : ""),
        big: !!highlights.length || outcomes.includes("6"),
      });
    }
    innings.push(card);
  }
  const end = events.at(-1)!.time;
  events.forEach((e) => (e.time /= end));
  const a = innings[0],
    b = innings[1];
  const margin =
    winner === first ? a.runs - b.runs + " runs" : 10 - b.wickets + " wickets";
  const best = winner ?? first,
    card = innings.find((x) => x.side === best)!,
    top = [...card.bat].sort((x, y) => y.runs - x.runs)[0];
  const key = [...innings.find((x) => x.side !== best)!.bowl].sort(
    (x, y) => y.wickets - x.wickets || y.balls - x.balls,
  )[0];
  const metric = (
    name: string,
    fn: (c: Innings) => string,
  ): [string, string, string] => [
    name,
    fn(innings.find((i) => i.side === 0)!),
    fn(innings.find((i) => i.side === 1)!),
  ];
  return {
    events,
    innings,
    scores,
    winner,
    strengths,
    headline:
      winner === null
        ? "Match tied"
        : manager(g, winner) +
          (g.ai && winner === 0 ? " win by " : " wins by ") +
          margin,
    star: [...points].sort((a, b) => b[1] - a[1])[0][0],
    report:
      g.pitch +
      " · " +
      toss +
      " " +
      top.name +
      " led " +
      manager(g, best) +
      " with " +
      top.runs +
      " off " +
      top.balls +
      ". " +
      key.name +
      " returned " +
      key.wickets +
      "/" +
      key.runs +
      " from " +
      overs(key.balls) +
      " overs. " +
      (grades[best].favoured
        ? grades[best].favoured + " bowling options suited the pitch."
        : ""),
    stats: [
      metric("Overs", (c) => overs(c.balls)),
      metric("Run rate", (c) => ((c.runs * 6) / c.balls).toFixed(2)),
      metric("Boundaries", (c) =>
        String(c.bat.reduce((n, p) => n + p.fours + p.sixes, 0)),
      ),
      metric("Extras", (c) => String(c.extras)),
      ["XI average", ...grades.map((x) => x.rating.toFixed(1))] as [
        string,
        string,
        string,
      ],
      ["Batting strength", ...grades.map((x) => x.batting.toFixed(1))] as [
        string,
        string,
        string,
      ],
      ["Bowling strength", ...grades.map((x) => x.bowling.toFixed(1))] as [
        string,
        string,
        string,
      ],
      ["Team strength", ...strengths],
    ],
    notes: [grades[0].notes, grades[1].notes],
  };
}
