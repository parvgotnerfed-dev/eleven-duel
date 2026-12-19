import { useEffect, useRef, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { motion, MotionConfig } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  CircleHelp,
  Copy,
  Gavel,
  Goal,
  Trophy,
  LoaderCircle,
  LogOut,
  Plus,
  Smartphone,
  Users,
  Sun,
  Moon,
  Volume2,
  VolumeX,
  Star as Spark,
  X,
  Shuffle,
  Clock3,
  ListOrdered,
  Lock,
  Shirt,
  Wallet,
  ArrowLeftRight,
  SkipForward,
  Bot,
} from "lucide-react";
import { useRoom, type Room } from "./useRoom";
import {
  BUDGET,
  canScout,
  groups,
  RAISES,
  difficulties,
  draftBoard,
  teamSlots,
  naturalRoles,
  manager,
  type Difficulty,
  eligible,
  limit,
  money,
  price,
  roster,
  squad,
  type Game,
  type Football,
  type Cricket,
} from "./game";
import {
  formations,
  pitchRows,
  roleChoices,
  slots,
  fit,
  cricketGrade,
  footballGrade,
  type Shape,
} from "./tactics";
import { sides, other, type Mode, type Side, type Star } from "./types";
import { Challenge } from "./Challenge";
import { MAIN_LOTS, SQUAD_CAP, scoutRoles } from "./market";
import { Match } from "./Match";
import "@fontsource/barlow-condensed/latin-800-italic.css";
import "./style.css";
import "./auction.css";

import { enabled, play, toggle } from "./audio";
import art from "./duel.webp";
function Mascot({ mode }: { mode: Mode }) {
  return (
    <span aria-hidden className={"mascot " + mode}>
      <img src={art} alt="" draggable={false} />
    </span>
  );
}
function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <section>
        <div className="row mb-5">
          <h2>{title}</h2>
          <button aria-label="Close" className="icon" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </section>
    </dialog>
  );
}
const standalone = location.protocol === "file:";
function Home({
  mode,
  change,
  r,
}: {
  mode: Mode;
  change: (m: Mode) => void;
  r: Room;
}) {
  const [menu, setMenu] = useState(false);
  const [input, setInput] = useState(""),
    [copied, setCopied] = useState(false),
    [difficulty, setDifficulty] = useState<Difficulty>("Medium");
  const wait = r.link === "waiting",
    err = r.link === "error";
  return (
    <main className="lobby">
      <div className="cover">
        <h1>
          <span>ELEVEN</span> <em>DUEL</em>
        </h1>
        <p>Outbid your rival. Build your XI. Win the match.</p>
      </div>
      <div className="posters">
        {(["Football", "Cricket"] as const).map((m) => (
          <button
            className={"poster " + m}
            key={m}
            onClick={() => {
              change(m);
              setMenu(true);
            }}
          >
            <Mascot mode={m} />
            <span className="poster-foot">
              <b>{m}</b>
              <span>
                <ArrowRight />
              </span>
            </span>
          </button>
        ))}
      </div>
      <div className="pick">
        <Spark fill="currentColor" size={15} /> Choose your sport{" "}
        <Spark fill="currentColor" size={15} />
      </div>
      {menu && r.link === "home" && (
        <Modal title={mode} close={() => setMenu(false)}>
          <div className="menu">
            <h3>
              <Bot /> Play with AI
            </h3>
            <div className="levels">
              {difficulties.map((d) => (
                <button
                  key={d}
                  aria-pressed={difficulty === d}
                  onClick={() => setDifficulty(d)}
                >
                  {d}
                </button>
              ))}
            </div>
            <p className="level-tip">
              {difficulty === "Impossible"
                ? "11 pairs. Set the price. The bot can pay 50M more or leave you the deal. You get the smallest purse that can win. One wrong offer ends your winning path. No timer."
                : difficulty === "Hard"
                  ? "Targets scarce roles, jumps bids and optimises the final XI."
                  : difficulty === "Medium"
                    ? "Builds a balanced XI and fights for stars."
                    : "A relaxed rival that sometimes lets bargains slip."}
            </p>
            <button
              className="primary wide"
              onClick={() => r.solo(mode, difficulty)}
            >
              Start solo <ArrowRight />
            </button>
            {!standalone && (
              <>
                <h3>
                  <Users /> Play online
                </h3>
                <button
                  className="secondary wide"
                  onClick={() => void r.online(mode)}
                >
                  <Plus /> Create room
                </button>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (input.length === 4) void r.online(mode, input);
                  }}
                >
                  <input
                    aria-label="Room code"
                    placeholder="Room code"
                    value={input}
                    autoComplete="off"
                    onChange={(e) =>
                      setInput(
                        e.target.value
                          .toUpperCase()
                          .replace(/[^A-Z]/g, "")
                          .slice(0, 4),
                      )
                    }
                  />
                  <button disabled={input.length !== 4} className="secondary">
                    Join <ArrowUpRight />
                  </button>
                </form>
              </>
            )}
            <button className="soft wide" onClick={() => r.local(mode)}>
              <Smartphone /> Pass &amp; Play <ChevronRight />
            </button>
          </div>
        </Modal>
      )}
      {r.link !== "home" && (
        <Modal
          title={
            err ? "Connection issue" : wait ? "Room created" : "Connecting…"
          }
          close={r.home}
        >
          {err ? (
            <>
              <p>{r.error}</p>
              {r.me === 1 && (
                <button
                  className="primary wide mt-5"
                  onClick={() => void r.online(mode, r.room)}
                >
                  Retry {r.room}
                </button>
              )}
              <button className="secondary wide mt-5" onClick={r.home}>
                Back to lobby
              </button>
            </>
          ) : wait ? (
            <div className="text-center">
              <small>{mode} · Room code</small>
              <div className="code">{r.room}</div>
              <button
                className="primary wide"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(location.href);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2200);
                  } catch {
                    window.prompt("Copy invite link", location.href);
                  }
                }}
              >
                {copied ? <Check /> : <Copy />}
                {copied ? "Link copied" : "Copy Invite Link"}
              </button>
              <p className="center gap-2 mt-6">
                <LoaderCircle size={17} className="animate-spin" />
                {r.status || "Waiting for Player 2"}
              </p>
              <p className="mt-2">Keep this tab open until the match ends.</p>
            </div>
          ) : (
            <div className="center gap-3 py-6 flex-wrap">
              <LoaderCircle className="animate-spin" />
              {r.link === "hosting" ? "Creating room" : "Joining " + r.room}
              {r.status && <p className="w-full text-center">{r.status}</p>}
            </div>
          )}
        </Modal>
      )}
    </main>
  );
}
export type LiveProps = { r: Room; g: Game };
function Clock({ g, r }: LiveProps) {
  const seconds = Math.max(0, Math.ceil((g.end - r.now) / 1000));
  useEffect(() => {
    if (seconds > 0 && seconds <= 3 && g.phase !== "sold") play("tick");
  }, [seconds, g.phase]);
  return (
    <strong className={"clock " + (seconds <= 4 ? "urgent" : "")}>
      <Clock3 size={17} />
      {String(seconds).padStart(2, "0")}s
    </strong>
  );
}
function Attributes({ p }: { p: Star }) {
  const stats =
    "position" in p
      ? {
          Pace: p.pace,
          Shot: p.shooting,
          Pass: p.passing,
          Dribble: p.dribbling,
          [p.position === "GK" ? "Saving" : "Defend"]: p.defending,
          Power: p.physical,
        }
      : {
          Avg: p.battingAvg,
          SR: p.strikeRate,
          Econ: p.bowlingEconomy || "—",
          Threat: p.wicketThreat || "—",
          Clutch: p.clutchRating,
        };
  return (
    <div className="attributes">
      {Object.entries(stats).map(([k, v]) => (
        <div key={k}>
          <small>{k}</small>
          <strong>{v}</strong>
        </div>
      ))}
    </div>
  );
}
type ManagerProps = LiveProps & { side: Side };
function ShapePicker({
  g,
  r,
  side,
  after,
}: ManagerProps & { after?: () => void }) {
  return (
    <select
      className="shape-picker"
      aria-label="Formation"
      disabled={g.ready[side]}
      value={g.custom[side] ? "custom" : g.shapes[side]}
      onChange={(e) => {
        r.act(side, { type: "shape", value: e.currentTarget.value as Shape });
        after?.();
      }}
    >
      {g.custom[side] && (
        <option disabled value="custom">
          {g.shapes[side]} · Edited
        </option>
      )}
      {(Object.keys(formations) as Shape[]).map((shape) => {
        const count = slots(shape).filter((role) => role === "CAM").length;
        return (
          <option key={shape} value={shape}>
            {shape}
            {count ? " · " + (count === 2 ? "2 CAM" : "CAM") : ""}
          </option>
        );
      })}
    </select>
  );
}
function RolePicker({ g, r, side, index }: ManagerProps & { index: number }) {
  const shape = g.shapes[side],
    roles = teamSlots(g, side),
    choices = roleChoices(shape, roles, index);
  if (choices.length < 2) return null;
  return (
    <select
      className="role-picker"
      aria-label={"Change " + roles[index] + " position " + (index + 1)}
      disabled={g.ready[side]}
      value={roles[index]}
      onChange={(e) =>
        r.act(side, {
          type: "position",
          index,
          shape,
          value: e.currentTarget.value,
        })
      }
    >
      {choices.map((role) => (
        <option key={role} value={role}>
          {role}
        </option>
      ))}
    </select>
  );
}
function DraftBoard({ g, side, r }: ManagerProps) {
  const local = r.isLocal;
  const rows = draftBoard(g, side);
  const football = g.mode === "Football";
  const roles = naturalRoles(roster[g.pool[g.index]]);
  const total = g.squads[side].length;
  const lines = football
    ? pitchRows(g.shapes[side])
    : [[0], [1, 2, 3, 4], [5, 6], [7, 8, 9, 10]];
  const titles = ["Wicketkeeper", "Batters", "All-rounders", "Bowlers"];
  const natural = rows
    .slice(0, 11)
    .filter((x) => x.player && !x.mismatch).length;
  const missing = rows.slice(0, 11).some((x) => x.mismatch);
  function seat(i: number) {
    const { position, player, mismatch } = rows[i];
    const fits =
      g.phase === "auction" &&
      roles.includes(position) &&
      (!player || mismatch);
    const short =
      player && player.name.length > 12
        ? player.name.split(" ").at(-1)
        : player?.name;
    const pitch = football && i < 11;
    return (
      <div
        key={i}
        className={
          "seat" +
          (player ? " taken" : "") +
          (fits ? " fits" : "") +
          (mismatch ? " unfit" : "")
        }
        title={player?.name}
      >
        {pitch ? (
          <div className="jersey">
            <Shirt />
            <b>{player?.overall ?? position}</b>
            <RolePicker g={g} r={r} side={side} index={i} />
          </div>
        ) : null}
        {player ? (
          <>
            <span className="signing">
              {pitch ? <b>{position}</b> : null}
              {pitch ? short : player.name}
            </span>
            {!pitch && <strong>{player.overall}</strong>}
            {mismatch && <small>Plays {naturalRoles(player)[0]}</small>}
          </>
        ) : (
          <span>{fits ? "Fits here" : "Open"}</span>
        )}
      </div>
    );
  }
  return (
    <aside className="draft" aria-label="Your squad">
      <div className="row team-title">
        <h2>{local ? manager(g, side) + "’s team" : "Your team"}</h2>
        {football && <ShapePicker g={g} r={r} side={side} />}
        <span>
          {total} / {SQUAD_CAP} signed
        </span>
      </div>
      {football && (
        <div className="tactics-note">
          Tap a shirt with ▾ to change its role.{" "}
          <b>
            {natural} natural {natural === 1 ? "fit" : "fits"}
          </b>
        </div>
      )}
      <div
        className={football ? "pitch rows-" + lines.length : "cricket-lines"}
        style={
          football
            ? { gridTemplateRows: "repeat(" + lines.length + ",1fr)" }
            : undefined
        }
      >
        {football && (
          <svg
            className="markings"
            viewBox="0 0 480 480"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path d="M12 12H468V468H12Z M12 240H468 M133 12V81H347V12 M185 12V38H295V12 M133 468V399H347V468 M185 468V442H295V468" />
            <circle cx="240" cy="240" r="57" />
            <circle cx="240" cy="240" r="2" />
            <path d="M202 81Q240 118 278 81 M202 399Q240 362 278 399" />
          </svg>
        )}
        {lines.map((line, index) => (
          <div className="team-line" key={index}>
            {!football && (
              <h3>
                {titles[index]}{" "}
                <span>
                  {line.filter((i) => rows[i].player).length}/{line.length}
                </span>
              </h3>
            )}
            <div className="players">{line.map(seat)}</div>
          </div>
        ))}
      </div>
      {missing && (
        <p className="misplaced">
          Amber marks a player outside their usual role.
        </p>
      )}
      <div className="bench">
        <h3>Substitutes · {Math.max(0, total - 11)}/4</h3>
        <div className="players">{[11, 12, 13, 14].map(seat)}</div>
      </div>
    </aside>
  );
}

function BidControls({ r, g, side }: LiveProps & { side: Side }) {
  const cur = price(g),
    cap = limit(g, side),
    sold = g.phase === "sold";
  const add = g.bid ? RAISES[0] : 0;
  const bid = (increment: 0 | (typeof RAISES)[number]) =>
    r.act(side, { type: "bid", add: increment, expectedPrice: cur });
  const fmt = (v: number) => money(g.mode, v);
  const status = sold
    ? "Lot closed"
    : g.folded[side]
      ? "Passed"
      : g.leader === side
        ? "Bid placed"
        : g.squads[side].length >= SQUAD_CAP
          ? "Squad full"
          : !eligible(g, side)
            ? "Budget reserved"
            : "";
  return (
    <section className="bid-pad" aria-label="Bid controls">
      <div className="row limits">
        <b>
          {g.leader === side
            ? "You lead"
            : g.leader !== null
              ? "Rival leads"
              : g.folded[other(side)]
                ? "Rival passed"
                : "Quick bid"}
        </b>
        <span>
          Max bid <b>{fmt(cap)}</b>
        </span>
      </div>
      <div className="raise-options" role="group" aria-label="Bid immediately">
        {RAISES.map((v) => (
          <button
            key={v}
            disabled={!!status || cur + v > cap}
            onClick={() => bid(v)}
          >
            <b>+{v}M</b>
            <span>{fmt(cur + v)}</span>
          </button>
        ))}
      </div>
      <div className="place-order">
        <button
          className="hammer"
          disabled={!!status || cur + add > cap}
          onClick={() => bid(add)}
        >
          <Gavel />
          {status || "Bid " + fmt(cur + add)}
        </button>
        <button
          className="pass-lot"
          disabled={!!status}
          onClick={() => r.act(side, { type: "pass" })}
        >
          Pass <SkipForward />
        </button>
      </div>
    </section>
  );
}

function ScoutControl({ g, r, side }: ManagerProps) {
  const pending = g.queue.find((q) => q.side === side);
  const left = g.scouts[side];
  const open = new Set(groups(g, side).flatMap((l) => l.open));
  const choices = scoutRoles[g.mode];
  return (
    <select
      className="scout-request"
      aria-label="Scout a position"
      title="Choose a position to add a bonus auction for both managers"
      value=""
      disabled={!canScout(g, side)}
      onChange={(e) =>
        r.act(side, {
          type: "scout",
          role: e.currentTarget.value,
          remaining: left,
        })
      }
    >
      <option value="" disabled>
        {pending
          ? pending.role + " queued"
          : left
            ? "Scout · " + left + " left"
            : "Scouts used"}
      </option>
      {[true, false].map((needed) => {
        const list = choices.filter((t) => open.has(t) === needed);
        return list.length ? (
          <optgroup
            key={String(needed)}
            label={needed ? "Open roles" : "Other roles"}
          >
            {list.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </optgroup>
        ) : null;
      })}
    </select>
  );
}
function Auction({ g, r }: LiveProps) {
  const [localSide, setLocalSide] = useState<Side>(0);
  const sold = g.phase === "sold",
    p = roster[g.pool[g.index]];
  const canAct = (s: Side) => g.leader !== s && eligible(g, s);
  const side = !r.isLocal
    ? r.me
    : sold
      ? (g.leader ?? localSide)
      : !canAct(localSide) && canAct(other(localSide))
        ? other(localSide)
        : localSide;
  const ms = Math.max(0, g.end - r.now),
    seconds = Math.ceil(ms / 1000),
    remaining = Math.min(1, ms / (g.bid ? 8000 : 15000));
  const urgent = !sold && seconds <= 4;
  useEffect(() => {
    if (sold) play(g.leader === null ? "pass" : "sold");
    else if (g.bid) play("bid");
  }, [sold, g.bid]);
  useEffect(() => {
    if (urgent && seconds > 0) play("tick");
  }, [urgent, seconds]);
  const football = "position" in p;
  const desc = football
    ? [p.clubOrEra, p.playstyle]
    : [
        p.specialty,
        p.battingStyle,
        p.bowlingType === "None" ? "" : p.bowlingType,
      ];
  return (
    <main className="auction-room">
      <div className="auction-stage">
        <section
          className={
            "spotlight" +
            (urgent ? " closing" : "") +
            (g.stage === "Marquee" ? " marquee" : "")
          }
        >
          <div className={"row lot-info" + (r.isLocal ? " shared" : "")}>
            <span>
              <i />
              {g.stage === "Auction" || g.stage === "Marquee" ? (
                <>
                  Lot {g.mainLot}/{MAIN_LOTS}
                </>
              ) : g.stage === "Second chance" ? (
                "Recall"
              ) : g.stage === "Transfers" ? (
                "Final"
              ) : (
                "Bonus"
              )}
            </span>
            <div className="rival-purse">
              <Wallet aria-hidden="true" />
              {r.isLocal ? manager(g, other(side)) : "Opponent"} purse
              <strong>{money(g.mode, g.cash[other(side)])}</strong>
            </div>
            {r.isLocal && (
              <button
                disabled={sold || !canAct(other(side))}
                onClick={() => setLocalSide(other(side))}
              >
                {manager(g, side)} <ArrowLeftRight />
              </button>
            )}
          </div>
          <div className="identity" key={p.id}>
            <div className="overall">
              <strong>{p.overall}</strong>
              <span>OVR</span>
            </div>
            <div className="bio">
              <div className="badges">
                {naturalRoles(p).map((role) => (
                  <b key={role}>{role}</b>
                ))}
                <span>{football ? p.nation : p.country}</span>
              </div>
              <h1 className={p.name.length > 18 ? "long-name" : ""}>
                {p.name}
              </h1>
              <p>{desc.filter(Boolean).join(" · ")}</p>
            </div>
          </div>
          <div className="window-note">
            {!g.recallsStarted && (
              <ScoutControl key={side} g={g} r={r} side={side} />
            )}
            <b>
              {g.stage === "Marquee"
                ? "★ Marquee · 93+"
                : g.stage === "Scout"
                  ? "Scout pick"
                  : g.stage === "Transfers"
                    ? "Final transfers"
                    : g.stage === "Second chance"
                      ? "Second chance"
                      : g.squads[side].length < 11
                        ? 11 - g.squads[side].length + " to complete XI"
                        : "XI complete"}
            </b>
            {g.recallsStarted && (
              <span>
                {g.squads[side].length < 11
                  ? 11 - g.squads[side].length + " to sign"
                  : "XI complete"}
              </span>
            )}
            {!football && <strong>{g.pitch}</strong>}
          </div>
          <Attributes p={p} />
          <div className="row market">
            <div aria-live="polite">
              <span>
                {sold
                  ? g.leader === null
                    ? "Unsold"
                    : !r.isLocal && g.leader === side
                      ? "Signed"
                      : "Sold"
                  : g.bid
                    ? "Current price"
                    : "Base price"}
              </span>
              <strong key={price(g)}>{money(g.mode, price(g))}</strong>
            </div>
            <div className="funds">
              <span>
                <Wallet />
                Budget left
              </span>
              <strong>{money(g.mode, g.cash[side])}</strong>
              <div className="balance-track">
                <div style={{ width: (100 * g.cash[side]) / BUDGET + "%" }} />
              </div>
            </div>
            {sold ? (
              <div className="stamp">
                <Gavel />
                {g.leader === null
                  ? "Unsold"
                  : r.isLocal
                    ? manager(g, g.leader)
                    : g.leader === side
                      ? "Yours!"
                      : "Sold"}
              </div>
            ) : (
              <div className="countdown" role="timer">
                <span>{urgent ? "Final call" : "Time left"}</span>
                <div className="dial">
                  <svg viewBox="0 0 80 80" aria-hidden="true">
                    <circle cx="40" cy="40" r="36" />
                    <circle
                      cx="40"
                      cy="40"
                      r="36"
                      pathLength="100"
                      strokeDasharray="100"
                      strokeDashoffset={100 * (1 - remaining)}
                    />
                  </svg>
                  <strong>
                    {seconds}
                    <sup>s</sup>
                  </strong>
                </div>
              </div>
            )}
          </div>
        </section>
        <BidControls
          key={[g.round, g.index, g.bid, side].join("-")}
          g={g}
          r={r}
          side={side}
        />
      </div>
      <DraftBoard g={g} side={side} r={r} />
    </main>
  );
}
function Lineup({ g, r }: LiveProps) {
  const [side, setSide] = useState<Side>(r.me),
    [selected, select] = useState<number | null>(null);
  const list = squad(g, side),
    football = g.mode === "Football",
    positions = teamSlots(g, side),
    locked = g.ready[side];
  const { strength, notes } = football
    ? footballGrade(list.slice(0, 11) as Football[], positions)
    : cricketGrade(list.slice(0, 11) as Cricket[], g.pitch);
  function swap(a: number, b: number) {
    if (!locked && a !== b) r.act(side, { type: "swap", a, b });
    select(null);
  }
  return (
    <main className="play lineup">
      <div className="row sub">
        <div className="eyebrow">
          {football ? <Goal /> : <ListOrdered />}
          {football ? "Formation" : "Batting order"}
        </div>
        <Clock r={r} g={g} />
      </div>
      <div className="row flex-wrap gap-2 mb-4">
        {r.isLocal ? (
          <div className="flex gap-2">
            {sides.map((s) => (
              <button
                key={s}
                className={s === side ? "primary" : "secondary"}
                onClick={() => {
                  setSide(s);
                  select(null);
                }}
              >
                {manager(g, s)}
                {g.ready[s] && <Check />}
              </button>
            ))}
          </div>
        ) : (
          <h2>Your XI</h2>
        )}
        {football ? (
          <ShapePicker g={g} r={r} side={side} after={() => select(null)} />
        ) : (
          <span className="tag">{g.pitch}</span>
        )}
      </div>
      <p>
        <strong>Strength {strength.toFixed(2)} · </strong>
        {locked
          ? "Lineup locked. Waiting for the other manager."
          : "Tap two players to swap. Lock your XI before time runs out."}
      </p>

      <div className="linegrid">
        <div>
          {list.map((p, i) => {
            const penalty =
              "position" in p && i < 11
                ? Math.round((1 - fit(p, positions[i])) * 100)
                : 0;
            return (
              <button
                key={p.id}
                disabled={locked}
                draggable={!locked}
                onDragStart={(e) =>
                  e.dataTransfer.setData("text/plain", String(i))
                }
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  swap(Number(e.dataTransfer.getData("text/plain")), i);
                }}
                onClick={() =>
                  selected === null ? select(i) : swap(selected, i)
                }
                className={
                  "slot wide " +
                  (selected === i ? "active" : "") +
                  (penalty ? " mismatch" : "")
                }
              >
                <small>
                  {i >= 11 ? "SUB" : football ? positions[i] : i + 1}
                </small>
                <b>{p.name}</b>
                <span>
                  {"position" in p
                    ? p.preferredRoles.join("/")
                    : p.role + " · " + p.battingStyle}
                </span>
                {penalty > 0 && <em>−{penalty}%</em>}
                <strong>{p.overall}</strong>
              </button>
            );
          })}
        </div>
        <aside className="panel">
          <h3>{selected === null ? "Tactical report" : list[selected].name}</h3>
          {selected === null ? (
            <>
              <p>{notes[0]}</p>
              <details>
                <summary>Team insights</summary>
                {notes.slice(1).map((n) => (
                  <p key={n}>{n}</p>
                ))}
              </details>
            </>
          ) : (
            <>
              <p>
                {"position" in list[selected]
                  ? list[selected].playstyle
                  : list[selected].specialty}
              </p>
              <Attributes p={list[selected]} />
              {football && selected < 11 && (
                <RolePicker g={g} r={r} side={side} index={selected} />
              )}
            </>
          )}
          <button
            className="secondary wide"
            disabled={locked}
            onClick={() => {
              r.act(side, { type: "auto" });
              select(null);
            }}
          >
            <Shuffle />
            Auto-pick XI
          </button>
        </aside>
      </div>
      <div className="bar">
        <button
          className="primary wide"
          disabled={locked}
          onClick={() => {
            r.act(side, { type: "ready" });
            select(null);
            if (r.isLocal) setSide(other(side));
          }}
        >
          <Lock />
          {locked
            ? "Waiting for opponent"
            : g.ai
              ? "Lock your XI"
              : "Lock " + manager(g, side) + " XI"}
        </button>
      </div>
    </main>
  );
}
function App() {
  const r = useRoom(),
    g = r.game;
  const [choice, setChoice] = useState<Mode>("Football"),
    [modal, setModal] = useState<"rules" | "leave" | null>(null),
    [dark, setDark] = useState(
      () => document.documentElement.dataset.theme === "dark",
    ),
    [volume, setVolume] = useState(enabled);
  const mode = g?.mode ?? choice;
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [
    g?.phase === "lineup",
    !!g,
    g?.phase === "verdict",
    g?.phase === "match",
  ]);
  function leave() {
    setChoice(mode);
    r.home();
    setModal(null);
  }
  return (
    <MotionConfig reducedMotion="user">
      <div
        data-sport={mode}
        onPointerDown={(e) => {
          const b = (e.target as HTMLElement).closest("button");
          if (b && !b.disabled) {
            const rect = b.getBoundingClientRect();
            b.style.setProperty("--x", e.clientX - rect.left + "px");
            b.style.setProperty("--y", e.clientY - rect.top + "px");
            if (!b.classList.contains("icon")) play("tap");
          }
        }}
      >
        <header>
          <nav className="row">
            <button
              className="brand"
              aria-label="Eleven Duel home"
              onClick={() => (g ? setModal("leave") : r.home())}
            >
              <Trophy fill="#ffda55" />{" "}
              <span>
                ELEVEN <em>DUEL</em>
              </span>
            </button>
            <div className="flex gap-2 items-center">
              {g && (
                <small className="mr-2 max-sm:hidden">
                  {g.ai ? "AI · " + g.ai : r.isLocal ? "Local" : r.room} ·{" "}
                  {mode}
                </small>
              )}
              <button
                className="soft help"
                aria-label="How to play"
                onClick={() => setModal("rules")}
              >
                <CircleHelp />
                <span>How to play</span>
              </button>
              <button
                className="icon"
                aria-label={
                  dark ? "Switch to light mode" : "Switch to dark mode"
                }
                title={dark ? "Light mode" : "Dark mode"}
                onClick={() => {
                  const theme = dark ? "light" : "dark";
                  document.documentElement.dataset.theme = theme;
                  document
                    .querySelector('meta[name="theme-color"]')
                    ?.setAttribute("content", dark ? "#f9f5eb" : "#111120");
                  try {
                    localStorage.setItem("duel-theme", theme);
                  } catch {}
                  setDark(!dark);
                }}
              >
                {dark ? <Sun /> : <Moon />}
              </button>
              <button
                className="icon"
                aria-label={volume ? "Mute" : "Enable sound"}
                onClick={() => {
                  toggle(!volume);
                  setVolume(!volume);
                }}
              >
                {volume ? <Volume2 /> : <VolumeX />}
              </button>
              {g && (
                <button
                  className="icon"
                  aria-label="Leave game"
                  onClick={() => setModal("leave")}
                >
                  <LogOut />
                </button>
              )}
            </div>
          </nav>
        </header>
        <motion.div
          key={!g ? "home" : g.phase === "sold" ? "auction" : g.phase}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
        >
          {!g ? (
            <Home mode={mode} change={setChoice} r={r} />
          ) : g.phase === "lineup" ? (
            <Lineup g={g} r={r} />
          ) : g.phase === "auction" || g.phase === "sold" ? (
            g.challenge ? (
              <Challenge key={g.index} g={g} r={r} />
            ) : (
              <Auction g={g} r={r} />
            )
          ) : (
            <Match g={g} r={r} leave={leave} />
          )}
        </motion.div>
        {modal === "rules" && (
          <Modal title="How to play" close={() => setModal(null)}>
            <div className="rules">
              {[
                [
                  "01 · Bring a rival",
                  standalone
                    ? "Choose your sport and play against AI or take turns bidding on this device."
                    : "Play against AI, host a room and send its link, or play on one screen. The host selects the sport. Keep both tabs open.",
                ],
                [
                  "02 · Win the auction",
                  "Each manager gets " +
                    money(mode, BUDGET) +
                    " for 11 starters. Tap +10M, +25M or +50M to bid the total shown immediately. The hammer bids the base price or the smallest raise. On one screen, switch managers with the arrows before opening. Counterbids switch turns automatically. Each lot lasts 15s, resetting to 8s per bid. Passing is final for that lot.",
                ],
                [
                  "03 · Build your XI",
                  "45 main lots include three surprise stars rated 93+. Buy 11–15 players at your own pace. Your bid limit keeps 20M per missing starter. Choose a position under Scout to add a shared bonus lot. Each manager has three requests, one pending at a time.",
                ],
                [
                  "After lot 45",
                  "Up to three top unsold players return once. If an XI is short, fresh players in missing roles go to auction. Both sides can bid up to 15 players. Nobody signs automatically. Finish your XI before the transfer pool runs out.",
                ],
                [
                  "Impossible · Perfect auction",
                  "Set a price for each of 11 pairs. The bot can pay 50M more or let you buy. The other player signs free. The lineups are fixed. You start with the minimum purse that can force a win. The bot checks all 2,048 lineups. Every offer must keep a win possible against both replies. Retry the same draw to correct a mistake.",
                ],
                [
                  "04 · Set tactics",
                  "You share 60s and both must lock an XI. " +
                    (mode === "Football"
                      ? "Choose your formation above the auction pitch. Tap a shirt with an arrow to change its position. A new formation resets individual edits. Changes carry into the final XI. The clock keeps running."
                      : "Pick a keeper, five bowlers and a left-right top order. Save finishers for late overs."),
                ],
                [
                  "05 · Watch the match",
                  "The higher team strength always wins. Equal strengths draw. Watch live or both vote to skip. Share the verdict card or start a fresh auction.",
                ],
              ].map(([t, p]) => (
                <div key={t}>
                  <h3>{t}</h3>
                  <p>{p}</p>
                </div>
              ))}
            </div>
          </Modal>
        )}
        {modal === "leave" && (
          <Modal title="Leave game?" close={() => setModal(null)}>
            <p>Leaving ends this game.</p>
            <div className="flex gap-3 mt-5">
              <button className="secondary grow" onClick={() => setModal(null)}>
                Stay
              </button>
              <button className="primary grow" onClick={leave}>
                Leave game
              </button>
            </div>
          </Modal>
        )}
        {r.link === "lost" && (
          <Modal title="Connection lost" close={leave}>
            <p>
              {r.me
                ? "Rejoin from this tab to resume."
                : "Game paused. Ask your opponent to rejoin from their original tab."}
            </p>
            {r.me === 1 && (
              <button
                className="primary wide mt-5"
                onClick={() => void r.online(mode, r.room)}
              >
                Reconnect
              </button>
            )}
            <button className="secondary wide mt-3" onClick={leave}>
              Leave game
            </button>
          </Modal>
        )}
      </div>
    </MotionConfig>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
if (!standalone && import.meta.env.PROD && "serviceWorker" in navigator)
  navigator.serviceWorker
    .register("./sw.js", { updateViaCache: "none" })
    .catch(() => {});
