export interface Player {
  id: string;
  name: string;
  overall: number;
  basePrice: number;
}
export interface Football extends Player {
  position: "GK" | "DEF" | "MID" | "FWD";
  preferredRoles: string[];
  clubOrEra: string;
  nation: string;
  pace: number;
  shooting: number;
  passing: number;
  dribbling: number;
  defending: number;
  physical: number;
  workRate: "High" | "Medium" | "Low";
  playstyle: string;
}
export interface Cricket extends Player {
  role: "BAT" | "AR" | "BOWL" | "WK";
  battingStyle: "LHB" | "RHB";
  bowlingType: "Pace" | "Spin" | "None";
  specialty: string;
  country: string;
  battingAvg: number;
  strikeRate: number;
  bowlingEconomy: number;
  wicketThreat: number;
  clutchRating: number;
}
export type Star = Football | Cricket;
export type Mode = "Football" | "Cricket";
export type Side = 0 | 1;
export type Pair<T> = [T, T];
export const sides: Pair<Side> = [0, 1];
export const other = (s: Side): Side => (s === 0 ? 1 : 0);
export const team = (s: Side) => (s === 0 ? "Player 1" : "Player 2");
export const range = (n: number) => Array.from({ length: n }, (_, i) => i);
export const clamp = (n: number, a: number, b: number) =>
  Math.max(a, Math.min(b, n));
export const average = (ns: number[]) =>
  ns.reduce((a, b) => a + b, 0) / Math.max(ns.length, 1);
export function random(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
