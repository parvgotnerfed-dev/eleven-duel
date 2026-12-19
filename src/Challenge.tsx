import { useState, useEffect } from "react";
import { Gavel, Minus, Plus, RotateCw, ScanEye } from "lucide-react";
import { money, roster } from "./game";
import { seats } from "./market";
import { chip } from "./perfect";
import type { LiveProps } from "./main";
import { play } from "./audio";

export function RunReport({ g, r }: LiveProps) {
  const reviews = g.challenge!.review,
    miss = reviews.findIndex((t) => !t.correct),
    decision = reviews[miss];
  const fmt = (n: number) => money(g.mode, n);
  return (
    <section className="panel run-summary">
      <div>
        <h3>
          {miss < 0
            ? "Perfect run · 11/11"
            : "First mistake · Pair " + (miss + 1)}
        </h3>
        <p>
          {miss < 0 ? (
            "Every offer kept a win possible."
          ) : (
            <>
              You offered {fmt(decision.offer)} for {roster[g.pool[miss]].name}.{" "}
              {decision.taken ? "The bot outbid you." : "The bot let you pay."}{" "}
              A winning offer was{" "}
              <strong>
                {fmt(decision.low)}
                {decision.high !== decision.low
                  ? " – " + fmt(decision.high)
                  : ""}
              </strong>
              .
            </>
          )}
        </p>
      </div>
      <button className="secondary" onClick={() => r.act(0, { type: "retry" })}>
        <RotateCw />
        Retry draw
      </button>
    </section>
  );
}

export function Challenge({ g, r }: LiveProps) {
  const [bid, setBid] = useState(0);
  const i = g.index,
    sold = g.phase === "sold",
    run = g.challenge!,
    p = roster[g.pool[i]],
    q = roster[g.alternates[i]];
  const fmt = (n: number) => money(g.mode, n);
  const positions = seats(g.mode);
  const label = (j: number) =>
    positions[g.positions[j]] +
    (g.mode === "Cricket" ? " · #" + (g.positions[j] + 1) : "");
  const gaps = g.pool
    .map((id, j) => ({
      j,
      diff: roster[id].overall - roster[g.alternates[j]].overall,
    }))
    .slice(i + 1)
    .sort((a, b) => b.diff - a.diff || g.positions[a.j] - g.positions[b.j]);
  const error = run.review.some((d) => !d.correct);
  const mine = g.leader === 0;
  useEffect(() => {
    if (sold) play("sold");
  }, [sold]);
  return (
    <main className="challenge">
      <div className="row duel-top">
        <span>Impossible &nbsp; / &nbsp; {i + 1} of 11</span>
        <span>{g.mode === "Football" ? g.shapes[0] : g.pitch}</span>
      </div>
      <div className="duel-progress">
        {g.pool.map((id, j) => (
          <i
            key={id}
            className={
              run.review[j]
                ? run.review[j].correct
                  ? "hit"
                  : "miss"
                : j === i
                  ? "current"
                  : ""
            }
          />
        ))}
      </div>
      <div className="duel-layout">
        <div className="duel-left">
          <section className="pair-stage panel">
            <div className="row">
              <strong>{label(i)}</strong>
              <span>+{p.overall - q.overall} OVR difference</span>
            </div>
            <div className="pair-cards" key={i}>
              {[p, q].map((v, k) => (
                <div className="pair-card" key={v.id}>
                  <small>
                    {sold
                      ? (k === 0) === mine
                        ? "Your signing"
                        : "AI signing"
                      : k
                        ? "Free alternative"
                        : "Up for bid"}
                  </small>
                  <div className="overall">
                    <strong>{v.overall}</strong>
                    <span>OVR</span>
                  </div>
                  <h2>{v.name}</h2>
                  <p>
                    {"position" in v
                      ? v.clubOrEra + " · " + v.nation
                      : v.country + " · " + v.battingStyle}
                  </p>
                  <p>
                    {"position" in v
                      ? v.playstyle + " · " + v.workRate + " work rate"
                      : v.specialty +
                        (v.bowlingType !== "None" ? " · " + v.bowlingType : "")}
                  </p>
                </div>
              ))}
            </div>
          </section>
          <section className="panel offer-pad">
            <div className="row purses">
              <div>
                Your purse<strong>{fmt(g.cash[0])}</strong>
              </div>
              <div>
                Bot purse<strong>{fmt(g.cash[1])}</strong>
              </div>
            </div>
            {sold ? (
              <div className="response" role="status">
                <b>{mine ? "The bot passed" : "The bot paid " + fmt(g.bid)}</b>
                <p>
                  You signed {mine ? p.name : q.name} for{" "}
                  {fmt(mine ? g.bid : 0)}.
                </p>
              </div>
            ) : (
              <>
                <div className="row range-row">
                  <button
                    className="soft"
                    aria-label="Reduce offer"
                    disabled={!bid}
                    onClick={() => setBid(bid - chip)}
                  >
                    <Minus />
                  </button>
                  <input
                    type="range"
                    min={0}
                    step={chip}
                    max={g.cash[0]}
                    disabled={!g.cash[0]}
                    aria-label="Your offer"
                    value={bid}
                    onChange={(e) => setBid(+e.currentTarget.value)}
                  />
                  <button
                    className="soft"
                    aria-label="Increase offer"
                    disabled={bid === g.cash[0]}
                    onClick={() => setBid(bid + chip)}
                  >
                    <Plus />
                  </button>
                </div>
                <button
                  className="primary wide"
                  onClick={() =>
                    r.act(0, { type: "offer", index: i, amount: bid })
                  }
                >
                  <Gavel />
                  Offer {fmt(bid)}
                </button>
                <p>
                  {bid >= g.cash[1]
                    ? "The bot cannot top this. You’ll pay your offer."
                    : "The bot can pay " +
                      fmt(bid + chip) +
                      " or let you pay " +
                      fmt(bid) +
                      "."}
                </p>
              </>
            )}
          </section>
        </div>
        <aside className="panel scout">
          <h3>
            <ScanEye /> {error ? "Run review" : "Scouting report"}
          </h3>
          {error ? (
            <RunReport g={g} r={r} />
          ) : (
            <p>
              Keep a winning path through all 11 offers. The other player joins
              the losing bidder for free. Positions are locked.
            </p>
          )}
          {gaps.length > 0 && (
            <>
              <h4>Remaining gaps · largest first</h4>
              <div className="gaps">
                {gaps.map(({ j, diff }) => (
                  <div key={j}>
                    <span>{label(j)}</span>
                    <div>
                      <i
                        style={{
                          width: Math.min(100, (diff / 18) * 100) + "%",
                        }}
                      />
                    </div>
                    <b>+{diff}</b>
                  </div>
                ))}
              </div>
            </>
          )}
          {!gaps.length && <p>Last pair. Unspent money earns no points.</p>}
          <details>
            <summary>Your signings ({g.squads[0].length})</summary>
            {g.squads[0].map((id, j) => (
              <div className="row" key={id}>
                <b>{label(j)}</b>
                {roster[id].name}
                <b>{roster[id].overall}</b>
              </div>
            ))}
          </details>
        </aside>
      </div>
    </main>
  );
}
