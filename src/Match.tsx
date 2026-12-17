import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { FastForward, Share2, Trophy, RotateCw, Radio } from "lucide-react";
import { simulate, overs, type Result, type Innings } from "./sim";
import { duration, xi, role, manager, type Game } from "./game";
import { clamp, sides } from "./types";
import type { LiveProps } from "./main";

async function share(g: Game, result: Result) {
  const canvas = document.createElement("canvas");
  canvas.width = 1120;
  canvas.height = 1120;
  const c = canvas.getContext("2d")!,
    accent = g.mode === "Football" ? "#39efa1" : "#37deff";
  c.fillStyle = "#09090b";
  c.fillRect(0, 0, 1120, 1120);
  function text(
    t: string,
    x: number,
    y: number,
    size: number,
    color = "#fafafa",
    w = 1000,
  ) {
    c.fillStyle = color;
    c.font = "bold " + size + "px Inter, sans-serif";
    c.fillText(t, x, y, w);
  }
  text("ELEVEN DUEL     /     " + g.mode.toUpperCase(), 55, 70, 26, accent);
  text(result.headline, 55, 165, 68);
  sides.forEach((s) => {
    const x = 55 + s * 520;
    text(
      manager(g, s) + "    " + result.scores[s],
      x,
      265,
      45,
      s ? "#ffc56f" : accent,
      480,
    );
    xi(g, s).forEach((p, i) => {
      const y = 300 + i * 61;
      c.fillStyle = i % 2 ? "#141416" : "#1b1b1f";
      c.fillRect(x, y, 490, 58);
      text(role(p), x + 13, y + 37, 18, accent);
      text(p.name, x + 85, y + 38, 24, "white", 340);
      text(String(p.overall), x + 443, y + 38, 21, "#b0b0ba");
    });
  });
  text("PLAYER OF THE MATCH    /    " + result.star, 55, 1055, 28, accent);
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject())),
  );
  const file = new File([blob], "eleven-verdict.png", { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ title: "Eleven Duel", files: [file] });
      return;
    } catch (e) {
      if ((e as Error).name === "AbortError") return;
    }
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(file);
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
function Card({ c, g }: { c: Innings; g: Game }) {
  return (
    <details className="panel scorecard" open>
      <summary>
        {manager(g, c.side)} · {c.runs}/{c.wickets} ({overs(c.balls)} ov)
      </summary>
      <table>
        <thead>
          <tr>
            <th>Batting</th>
            <th>R</th>
            <th>B</th>
            <th>4s</th>
            <th>6s</th>
            <th>SR</th>
          </tr>
        </thead>
        <tbody>
          {c.bat.map((p, i) => (
            <tr key={p.name}>
              <td>
                {p.name}
                <p>
                  {p.out || (i < c.wickets + 2 ? "not out" : "did not bat")}
                </p>
              </td>
              <td>{p.runs}</td>
              <td>{p.balls}</td>
              <td>{p.fours}</td>
              <td>{p.sixes}</td>
              <td>{p.balls ? ((100 * p.runs) / p.balls).toFixed(1) : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>Extras · {c.extras} byes</p>
      <table>
        <thead>
          <tr>
            <th>Bowling</th>
            <th>O</th>
            <th>R</th>
            <th>W</th>
            <th>Econ</th>
          </tr>
        </thead>
        <tbody>
          {c.bowl
            .filter((p) => p.balls)
            .map((p) => (
              <tr key={p.name}>
                <td>{p.name}</td>
                <td>{overs(p.balls)}</td>
                <td>{p.runs}</td>
                <td>{p.wickets}</td>
                <td>{((6 * p.runs) / p.balls).toFixed(2)}</td>
              </tr>
            ))}
        </tbody>
      </table>
    </details>
  );
}
export function Match({ g, r, leave }: LiveProps & { leave: () => void }) {
  const result = useMemo(() => simulate(g), [g]);
  const [notice, setNotice] = useState("");
  const done = g.phase === "verdict",
    progress = done ? 1 : clamp(1 - (g.end - r.now) / duration(g.mode), 0, 1);
  const events = result.events.filter((e) => e.time <= progress).reverse(),
    last = events[0];
  const football = g.mode === "Football";
  const log = (
    <section className="panel feed">
      {events.map((e, i) => (
        <motion.div
          key={events.length - i}
          initial={i === 0 ? { opacity: 0.1, x: -6 } : false}
          animate={{ opacity: 1, x: 0 }}
          className={e.big ? "big" : ""}
        >
          <small>
            {e.label}
            {e.side !== undefined ? " · P" + (e.side + 1) : ""}
          </small>
          <span>{e.text}</span>
        </motion.div>
      ))}
    </section>
  );
  return (
    <main className="play">
      <div className="row sub">
        <span className="eyebrow">
          {done ? <Trophy /> : <Radio />}
          {done ? "Match verdict" : "Live match"}
        </span>
        {done ? (
          <button
            className="soft"
            onClick={() =>
              share(g, result).catch(() =>
                setNotice("Could not save card. Try another browser."),
              )
            }
          >
            <Share2 />
            Share card
          </button>
        ) : (
          <button
            className="soft"
            disabled={g.ready[r.me]}
            onClick={() => r.act(r.me, { type: "skip" })}
          >
            <FastForward />
            {g.ready[r.me] ? "Skip requested" : "Skip match"}
          </button>
        )}
      </div>
      {notice && <p>{notice}</p>}
      <section className="panel result">
        <small>
          {g.forfeit
            ? "Forfeit"
            : football
              ? done
                ? "Full time"
                : Math.floor(progress * 90) + "′"
              : g.pitch + " · " + last.label}
        </small>
        <div className="grid grid-cols-2 my-4">
          {sides.map((s) => (
            <div key={s} className={"side" + s}>
              <b>
                <i />
                {manager(g, s)}
              </b>
              <strong>{last.score[s]}</strong>
              <p>{football ? g.shapes[s] : "T20"}</p>
            </div>
          ))}
        </div>
        {done ? (
          <>
            <h2>{result.headline}</h2>
            {!g.forfeit && (
              <p className="mt-2">
                Player of the match · <b>{result.star}</b>
              </p>
            )}
          </>
        ) : (
          <div className="meter">
            <div style={{ width: progress * 100 + "%" }} />
          </div>
        )}
      </section>
      {!done ? (
        <>
          <h3 className="my-4">Live commentary</h3>
          {log}
        </>
      ) : (
        <>
          <div className="panel breakdown">
            <h3>Tactical breakdown</h3>
            <p>{result.report}</p>
            {result.stats.map(([name, a, b]) => (
              <div className="row list" key={name}>
                <strong>{a}</strong>
                <span>{name}</span>
                <strong>{b}</strong>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3">
            {sides.map((s) => (
              <div key={s} className={"panel squad side" + s}>
                <h3>
                  <i />
                  {manager(g, s)}
                </h3>
                {xi(g, s).map((p) => (
                  <div key={p.id}>
                    <small>{role(p)}</small>
                    {p.name}
                  </div>
                ))}
                {result.notes[s].map((note) => (
                  <p key={note}>{note}</p>
                ))}
              </div>
            ))}
          </div>
          {result.innings?.map((c) => (
            <Card key={c.side} c={c} g={g} />
          ))}
          <details className="mt-4">
            <summary>Match commentary</summary>
            {log}
          </details>
          <div className="bar flex gap-2">
            <button className="secondary grow" onClick={leave}>
              Lobby
            </button>
            <button
              className="primary grow"
              disabled={g.ready[r.me] || !!r.error}
              onClick={() => r.act(r.me, { type: "rematch" })}
            >
              <RotateCw />
              {r.error || (g.ready[r.me] ? "Rematch requested" : "Rematch")}
            </button>
          </div>
        </>
      )}
    </main>
  );
}
