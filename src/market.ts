import { footballPlayers } from "./data/footballPlayers";
import { cricketPlayers } from "./data/cricketPlayers";
import { extraCricket } from "./data/expansion";
import { defaultShape, slots } from "./tactics";
import { random, type Mode, type Star } from "./types";

export const players: Record<Mode, Star[]> = {
  Football: footballPlayers,
  Cricket: [...cricketPlayers, ...extraCricket],
};
export const roster: Record<string, Star> = Object.fromEntries(
  Object.values(players)
    .flat()
    .map((p) => [p.id, p]),
);
export const role = (p: Star) => ("position" in p ? p.position : p.role);
export const naturalRoles = (p: Star): string[] =>
  "position" in p ? p.preferredRoles : [p.role];
export const seats = (mode: Mode) =>
  mode === "Football"
    ? slots(defaultShape)
    : "WK BAT BAT BAT BAT AR AR BOWL BOWL BOWL BOWL".split(" ");
export const windows = ["Opening", "Main draw", "Final call"] as const;
export const floors = [3, 7, 11],
  ceilings = [5, 9, 13];
export const reservePrice = 20;
export function draw(
  mode: Mode,
  seed: number,
  paired: boolean,
  avoid: string[] = [],
) {
  const rng = random(seed ^ 0xb7319531);
  function shuffle<T>(a: T[]) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  const used = new Set<string>(),
    recent = new Set(avoid);
  // Allocate scarce positions before flexible slots. Prefer a new face over a repeated tier.
  const order = seats(mode)
    .map((seat, index) => ({
      seat,
      index,
      cards: players[mode].filter((p) => naturalRoles(p).includes(seat)),
    }))
    .sort((a, b) => a.cards.length - b.cards.length);
  function pick(cards: Star[], test: (p: Star) => boolean) {
    const free = cards.filter((p) => !used.has(p.id));
    const fresh = free.filter((p) => !recent.has(p.id));
    const candidates = fresh.length ? fresh : free;
    const matches = candidates.filter(test);
    const list = matches.length ? matches : candidates;
    const p = list[Math.floor(rng() * list.length)];
    used.add(p.id);
    return p;
  }
  const pool: string[] = [],
    alternates: string[] = [],
    positions: number[] = [];
  for (let w = 0; w < (paired ? 1 : 3); w++) {
    const tiers = shuffle([0, 0, 0, 0, 1, 1, 1, 1, 1, 2, 2]);
    const lots = order.map(({ cards, seat, index }, i) => {
      // Protect both fullbacks and a specialist No. 10 in every window.
      if (mode === "Football" && ["LB", "RB", "CAM"].includes(seat)) {
        const specialists = cards.filter(
          (p) =>
            naturalRoles(p)[0] === seat && !used.has(p.id) && !recent.has(p.id),
        );
        if (specialists.length >= 2) cards = specialists;
      }
      const high = mode === "Football" ? 91 : 87;
      const star = pick(cards, (p) =>
        paired
          ? p.overall >= high
          : tiers[i] === 0
            ? p.overall >= high
            : tiers[i] === 1
              ? p.overall >= high - 6 && p.overall < high
              : p.overall < high - 6,
      );
      const gap = 4 + Math.floor(rng() * 12);
      const alt = paired
        ? pick(
            cards.filter((p) => p.overall < star.overall),
            (p) => Math.abs(p.overall - (star.overall - gap)) <= 2,
          )
        : null;
      return { index, star, alt };
    });
    for (const { index, star, alt } of shuffle(lots)) {
      positions.push(index);
      if (alt) alternates.push(alt.id);
      pool.push(star.id);
    }
  }
  const reserves = shuffle(players[mode].filter((p) => !used.has(p.id))).map(
    (p) => p.id,
  );
  return { pool, alternates, positions, reserves };
}
