const sounds = {
  tap: [520],
  bid: [510, 760],
  sold: [392, 523, 784],
  pass: [300, 202],
  tick: [880],
  goal: [392, 523, 659, 784, 1046],
  four: [587, 740, 880],
  six: [440, 660, 880, 1320],
  wicket: [240, 155, 95],
  run: [650],
  milestone: [523, 659, 784, 1047, 1318],
  win: [392, 523, 659, 784, 659, 784, 1047],
  loss: [440, 415, 330, 220],
  draw: [392, 440, 392],
  start: [330, 494, 659],
  save: [380, 510],
};
export type Cue = keyof typeof sounds;
let ctx: AudioContext | undefined, bus: GainNode | undefined;
export let enabled = true;
try {
  enabled = localStorage.getItem("duel-sound") !== "off";
} catch {}
export function toggle(on: boolean) {
  enabled = on;
  if (bus) bus.gain.value = on ? 1 : 0;
  try {
    localStorage.setItem("duel-sound", on ? "on" : "off");
  } catch {}
  if (on) play("bid");
}
export function play(key: Cue) {
  if (!enabled || document.hidden) return;
  try {
    const c = (ctx ??= new AudioContext());
    if (!bus) {
      bus = c.createGain();
      bus.connect(c.destination);
    }
    if (c.state === "suspended") void c.resume().catch(() => {});
    const loud = ["goal", "win", "milestone", "six"].includes(key);
    const short = ["tap", "tick", "run"].includes(key);
    sounds[key].forEach((hz, i) => {
      const osc = c.createOscillator(),
        gain = c.createGain(),
        t = c.currentTime + i * (loud ? 0.105 : 0.075),
        duration = short ? 0.07 : loud ? 0.36 : 0.19;
      osc.type = short ? "sine" : "triangle";
      osc.frequency.setValueAtTime(hz, t);
      if (key === "wicket" || key === "tap")
        osc.frequency.exponentialRampToValueAtTime(hz * 0.55, t + duration);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(short ? 0.038 : 0.105, t + 0.009);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
      osc.connect(gain).connect(bus!);
      osc.start(t);
      osc.stop(t + duration);
    });
    if (loud || key === "wicket") {
      const len = loud ? 1.25 : 0.15;
      const buffer = c.createBuffer(
        1,
        Math.floor(c.sampleRate * len),
        c.sampleRate,
      );
      const samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++)
        samples[i] = Math.random() * 2 - 1;
      const src = c.createBufferSource(),
        filter = c.createBiquadFilter(),
        gain = c.createGain();
      src.buffer = buffer;
      filter.type = "bandpass";
      filter.frequency.value = loud ? 870 : 260;
      gain.gain.value = 0.001;
      gain.gain.linearRampToValueAtTime(
        0.23,
        c.currentTime + (loud ? 0.22 : 0.01),
      );
      gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + len);
      src.connect(filter).connect(gain).connect(bus);
      src.start();
    }
  } catch {}
}
