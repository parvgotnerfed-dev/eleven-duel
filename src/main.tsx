import { useEffect, useRef, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  CircleHelp,
  Copy,
  Gavel,
  Goal,
  Link2,
  LoaderCircle,
  LogOut,
  Plus,
  Smartphone,
  Users,
  Volume2,
  VolumeX,
  WifiOff,
  X,
  Shuffle,
  Clock3,
  ListOrdered,
  Lock,
  History,
  Bot,
} from "lucide-react";
import { useRoom, type Room } from "./useRoom";
import {
  BUDGET,
  RAISES,
  difficulties,
  groups,
  manager,
  type Difficulty,
  eligible,
  limit,
  money,
  price,
  role,
  roster,
  squad,
  type Game,
  type Football,
  type Cricket,
} from "./game";
import {
  formations,
  slots,
  fit,
  cricketGrade,
  footballGrade,
  type Shape,
} from "./tactics";
import { sides, other, type Mode, type Side, type Star } from "./types";
import { Match } from "./Match";
import "@fontsource/barlow-condensed/latin-800-italic.css";
import "./style.css";

let sound = false,
  ctx: AudioContext | undefined;
function ping(f = 480) {
  if (!sound) return;
  try {
    ctx ??= new AudioContext();
    void ctx.resume();
    const o = ctx.createOscillator(),
      gain = ctx.createGain();
    o.connect(gain);
    gain.connect(ctx.destination);
    o.frequency.value = f;
    gain.gain.setValueAtTime(0.045, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.14);
    o.start();
    o.stop(ctx.currentTime + 0.15);
  } catch {
    /* Audio is optional. */
  }
}
function Sport({ mode }: { mode: Mode }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {mode === "Football" ? (
        <>
          <circle cx="12" cy="12" r="10" />
          <path d="M12 7l5 4-2 6H9l-2-6z" fill="currentColor" />
          <path d="M12 7V2M7 11L2.6 9M9 17l-3 3m9-3 3 3m-1-9 4.4-2" />
        </>
      ) : (
        <>
          <path d="m4 15 10-10 5 5L9 20q-2 2-4-1l-2-2zM17 7l5-5M6 15l3 3" />
          <circle cx="19" cy="18.5" r="2.7" />
        </>
      )}
    </svg>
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
  const [input, setInput] = useState(""),
    [copied, setCopied] = useState(false),
    [difficulty, setDifficulty] = useState<Difficulty>("Medium");
  const wait = r.link === "waiting",
    err = r.link === "error";
  return (
    <main className="lobby">
      <div className="hero">
        <AnimatePresence initial={false}>
          <motion.img
            key={mode}
            src={mode === "Football" ? "./football.webp" : "./cricket.webp"}
            alt=""
            initial={{ opacity: 0, scale: 1.06 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.36 }}
          />
        </AnimatePresence>
        <div className="heroText">
          <div className="eyebrow">
            <i />
            {standalone ? "Offline 1v1 auction" : "Live 1v1 auction"}
          </div>
          <h1>
            Build your
            <br />
            <em>dream XI.</em>
          </h1>
          <div className="selector">
            {(["Football", "Cricket"] as Mode[]).map((m) => (
              <button
                key={m}
                aria-pressed={mode === m}
                onClick={() => change(m)}
              >
                {mode === m && (
                  <motion.span
                    layoutId="sport"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.38 }}
                  />
                )}
                <Sport mode={m} />
                <b>{m}</b>
              </button>
            ))}
          </div>
        </div>
      </div>
      <section className="panel room ai-room">
        <div className="flex items-center gap-4">
          <span className="badge">
            <Bot />
          </span>
          <div>
            <h2>Play with AI</h2>
            <p>Build your XI against a computer manager.</p>
          </div>
        </div>
        <div className="ai-choices" aria-label="AI difficulty">
          {difficulties.map((d) => (
            <button
              key={d}
              className="secondary"
              aria-pressed={d === difficulty}
              onClick={() => setDifficulty(d)}
            >
              {d}
            </button>
          ))}
        </div>
        <button
          className="primary wide"
          onClick={() => r.solo(mode, difficulty)}
        >
          Start Solo <ArrowRight />
        </button>
      </section>
      {!standalone && (
        <div className="rooms">
          <section className="panel room">
            <div className="flex items-center gap-4">
              <span className="badge">
                <Plus />
              </span>
              <div>
                <h2>Create Room</h2>
                <p>Invite a friend with a link.</p>
              </div>
            </div>
            <button
              className="primary wide"
              onClick={() => void r.online(mode)}
            >
              Create Room <ArrowRight />
            </button>
          </section>
          <section className="panel room">
            <div className="flex items-center gap-4">
              <span className="badge">
                <Link2 />
              </span>
              <div>
                <h2>Join Room</h2>
                <p>Enter your friend’s room code.</p>
              </div>
            </div>
            <form
              className="flex gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                if (input.length === 4) void r.online(mode, input);
              }}
            >
              <input
                aria-label="Room code"
                autoCapitalize="characters"
                autoComplete="off"
                spellCheck={false}
                placeholder="ABCD"
                value={input}
                onChange={(e) =>
                  setInput(
                    e.target.value
                      .toUpperCase()
                      .replace(/[^A-Z]/g, "")
                      .slice(0, 4),
                  )
                }
              />
              <button className="secondary join" disabled={input.length !== 4}>
                Join <ArrowUpRight />
              </button>
            </form>
          </section>
        </div>
      )}
      <button
        className={"panel local wide " + (standalone ? "mt-5" : "")}
        onClick={() => r.local(mode)}
      >
        <Smartphone />
        <b>Pass &amp; Play</b>
        <span className="tag">
          <WifiOff size={13} />
          Offline
        </span>
        <span className="muted ml-auto text-sm max-sm:hidden">
          Two players, one device
        </span>
        <ChevronRight className="max-sm:ml-auto" />
      </button>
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
          Defend: p.defending,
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
function SquadBoard({ g, side }: { g: Game; side: Side }) {
  const list = squad(g, side);
  const avg = list.length
    ? (list.reduce((n, p) => n + p.overall, 0) / list.length).toFixed(1)
    : "—";
  const names: Record<string, string> = {
    GK: "Goalkeeper",
    DEF: "Defenders",
    MID: "Midfielders",
    FWD: "Forwards",
    WK: "Wicketkeeper",
    BAT: "Batters",
    AR: "All-rounders",
    BOWL: "Bowlers",
  };
  const roles = groups(g, side);
  const holes = roles.flatMap((x) => x.open);
  const bowlers = list.filter(
    (p) => "bowlingType" in p && p.bowlingType !== "None",
  ).length;
  return (
    <div className={"board side" + side}>
      <div className="board-summary">
        {[
          ["Bought", list.length],
          ["Avg rating", avg],
          ["Left", money(g.mode, g.cash[side])],
        ].map(([k, v]) => (
          <div key={k}>
            <small>{k}</small>
            <b>{v}</b>
          </div>
        ))}
      </div>
      <p>
        {g.mode === "Football" ? "4-3-3 natural fits" : "Suggested XI"} ·{" "}
        {holes.length ? "Missing " + holes.join(" · ") : "All roles covered"}
      </p>
      {g.mode === "Cricket" && (
        <p>Bowling options · {bowlers} / 5 recommended</p>
      )}
      {roles.map(({ label, target, members, open }) => (
        <section key={label}>
          <div className="row">
            <b>{names[label]}</b>
            <small className={!open.length ? "complete" : ""}>
              {target - open.length}/{target} {!open.length ? "✓" : "filled"}
            </small>
          </div>
          {members.map((p) => (
            <div className="signed" key={p.id}>
              <b>{p.overall}</b>
              <div>
                {p.name}
                <small>
                  {"position" in p ? p.preferredRoles.join(" / ") : p.specialty}
                </small>
              </div>
              <span>
                {money(
                  g.mode,
                  g.history.find((x) => x.id === p.id && x.owner === side)!
                    .price,
                )}
              </span>
            </div>
          ))}
          {open.length > 0 && (
            <div className="vacancies">
              {open.map((position, i) => (
                <span key={i}>+ {position}</span>
              ))}
            </div>
          )}
        </section>
      ))}
    </div>
  );
}
function Auction({ g, r }: LiveProps) {
  const [show, setShow] = useState<Side | "history" | null>(null);
  const p = roster[g.pool[g.index]],
    sold = g.phase === "sold",
    cur = price(g),
    fmt = (n: number) => money(g.mode, n);
  const timer = Math.max(
    0,
    Math.min(1, (g.end - r.now) / (g.bid ? 8000 : 15000)),
  );
  useEffect(() => {
    if (sold) ping(190);
    else if (g.bid) ping(720);
  }, [sold, g.bid]);
  return (
    <main className="play">
      <div className="row sub">
        <span className="eyebrow">
          <Gavel size={18} />
          {g.stage} · {g.index + 1} / {g.pool.length}
        </span>
        <button className="soft" onClick={() => setShow("history")}>
          <History size={16} />
          History
        </button>
      </div>
      <div className="grid grid-cols-2 gap-3 mb-4">
        {sides.map((s) => (
          <button
            className={
              "panel wallet side" + s + (g.leader === s ? " lead" : "")
            }
            key={s}
            onClick={() => setShow(s)}
          >
            <span>
              <i />
              {!r.isLocal && r.me === s ? "Your team" : manager(g, s)}
            </span>
            <strong>{fmt(g.cash[s])}</strong>
            <p>
              <Users size={14} /> {Math.min(11, g.squads[s].length)}/11
              {g.squads[s].length > 11
                ? " + " + (g.squads[s].length - 11) + " subs"
                : ""}
              <ChevronRight size={15} />
            </p>
            <div className="role-strip">
              {groups(g, s).map(({ label, open, target }) => (
                <div key={label} className={!open.length ? "covered" : ""}>
                  <small>{label}</small>
                  <b>
                    {target - open.length}/{target}
                  </b>
                </div>
              ))}
            </div>
          </button>
        ))}
      </div>
      <section className="panel lot" aria-live="polite">
        <div className="meter">
          <div style={{ width: (sold ? 0 : timer * 100) + "%" }} />
        </div>
        <div className="row">
          <span className="tag">
            {role(p)} · {"nation" in p ? p.nation : p.country}
          </span>
          <span aria-live="off">
            <Clock g={g} r={r} />
          </span>
        </div>
        <motion.div
          key={p.id}
          initial={{ opacity: 0, y: 7 }}
          animate={{ opacity: 1, y: 0 }}
          className="player"
        >
          <span className="rating">{p.overall}</span>
          <h2>{p.name}</h2>
        </motion.div>
        <p>
          {"position" in p
            ? [
                p.clubOrEra,
                p.preferredRoles.join(" / "),
                p.playstyle,
                p.workRate + " work rate",
              ].join(" · ")
            : [
                p.battingStyle,
                p.specialty,
                p.bowlingType === "None" ? "Non-bowler" : p.bowlingType,
              ].join(" · ")}
        </p>
        <Attributes p={p} />
        <div className="row price">
          <small>
            {g.leader === null
              ? "Base price"
              : manager(g, g.leader) +
                (g.ai && g.leader === 0 ? " lead" : " leads")}
          </small>
          <motion.strong
            key={cur}
            initial={{ scale: 1.17 }}
            animate={{ scale: 1 }}
          >
            {fmt(cur)}
          </motion.strong>
        </div>
        {sold && (
          <motion.div
            initial={{ scale: 1.12, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="sold"
          >
            <motion.span initial={{ rotate: -50 }} animate={{ rotate: 12 }}>
              <Gavel size={44} />
            </motion.span>
            <h2>
              {g.leader === null ? "Unsold" : "Sold to " + manager(g, g.leader)}
            </h2>
            {g.bid > 0 && fmt(cur)}
          </motion.div>
        )}
      </section>
      <div className={"controls " + (r.isLocal ? "pair" : "")}>
        {(r.isLocal ? sides : [r.me]).map((s) => {
          const can = eligible(g, s) && g.leader !== s && !sold;
          return (
            <section className={"panel side" + s} key={s}>
              <div className="row">
                <b>
                  <i />
                  {r.isLocal ? manager(g, s) : "Your bid"}
                </b>
                <small>Max {fmt(limit(g, s))}</small>
              </div>
              {can ? (
                <>
                  <div className="flex gap-2">
                    {RAISES.map((add) => (
                      <button
                        key={add}
                        className="secondary grow"
                        disabled={cur + add > limit(g, s)}
                        onClick={() => r.act(s, { type: "bid", add })}
                      >
                        +{add}M
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    {!g.bid && (
                      <button
                        className="primary grow"
                        onClick={() => r.act(s, { type: "bid", add: 0 })}
                      >
                        Bid {fmt(cur)}
                      </button>
                    )}
                    <button
                      className="soft grow"
                      onClick={() => r.act(s, { type: "pass" })}
                    >
                      Pass / Fold
                    </button>
                  </div>
                </>
              ) : (
                <p className="center grow">
                  {sold
                    ? "Lot closed"
                    : g.leader === s
                      ? "Highest bidder"
                      : g.folded[s]
                        ? "Passed"
                        : g.squads[s].length === 13
                          ? "Squad full"
                          : "Budget reserved"}
                </p>
              )}
            </section>
          );
        })}
      </div>
      <p className="hint">
        Bid limits account for the cheapest remaining starters. Next up ·{" "}
        {g.pool[g.index + 1]
          ? roster[g.pool[g.index + 1]].name
          : g.round === 1
            ? "Unsold players"
            : g.wildcards.length
              ? "Fresh wildcards"
              : "Unsold players"}
      </p>
      {show !== null && (
        <Modal
          title={
            show === "history"
              ? "Auction history"
              : !r.isLocal && show === r.me
                ? "Your team"
                : manager(g, show) + " squad"
          }
          close={() => setShow(null)}
        >
          {show !== "history" ? (
            <SquadBoard g={g} side={show} />
          ) : (
            <>
              {!g.history.length && <p>No lots closed yet.</p>}
              {[...g.history].reverse().map((x, i) => (
                <div key={i} className="row list">
                  <span>
                    {role(roster[x.id])} · {roster[x.id].name}
                  </span>
                  <b>
                    {x.owner === null
                      ? "Unsold"
                      : manager(g, x.owner) + " · " + fmt(x.price)}
                  </b>
                </div>
              ))}
            </>
          )}
        </Modal>
      )}
    </main>
  );
}
function Lineup({ g, r }: LiveProps) {
  const [side, setSide] = useState<Side>(r.me),
    [selected, select] = useState<number | null>(null);
  const list = squad(g, side),
    football = g.mode === "Football",
    positions = slots(g.shapes[side]),
    locked = g.ready[side];
  const notes = football
    ? footballGrade(list.slice(0, 11) as Football[], g.shapes[side]).notes
    : cricketGrade(list.slice(0, 11) as Cricket[], g.pitch).notes;
  function swap(a: number, b: number) {
    if (!locked && a !== b) r.act(side, { type: "swap", a, b });
    select(null);
  }
  return (
    <main className="play">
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
          <h2>{manager(g, side)} · XI</h2>
        )}
        {football ? (
          <select
            aria-label="Formation"
            disabled={locked}
            value={g.shapes[side]}
            onChange={(e) => {
              r.act(side, { type: "shape", value: e.target.value as Shape });
              select(null);
            }}
          >
            {Object.keys(formations).map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        ) : (
          <span className="tag">{g.pitch}</span>
        )}
      </div>
      <p>
        {locked
          ? "Lineup locked. Waiting for the other manager."
          : "Tap two players to swap or drag to reorder. Lock your XI before the clock runs out or forfeit."}
      </p>
      {football && <p>Amber shows a position penalty.</p>}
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
                className={"slot wide " + (selected === i ? "active" : "")}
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
            notes.map((n) => <p key={n}>{n}</p>)
          ) : (
            <>
              <p>
                {"position" in list[selected]
                  ? list[selected].playstyle
                  : list[selected].specialty}
              </p>
              <Attributes p={list[selected]} />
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
    [volume, setVolume] = useState(false);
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
            ping();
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
              <svg viewBox="0 0 42 32">
                <path d="M5 1h16L11 31H1l7-21H2zm20 0h16L31 31H21l7-21h-6z" />
              </svg>
              ELEVEN<em>DUEL</em>
            </button>
            <div className="flex gap-2 items-center">
              {g && (
                <small className="mr-2 max-sm:hidden">
                  {g.ai ? "AI · " + g.ai : r.isLocal ? "Local" : r.room} ·{" "}
                  {mode}
                  {!g.ai &&
                    !r.isLocal &&
                    (r.viaTabs ? " · Same browser" : " · WebRTC")}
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
                aria-label={volume ? "Mute" : "Enable sound"}
                onClick={() => {
                  sound = !volume;
                  setVolume(sound);
                  ping(620);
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
            <Auction g={g} r={r} />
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
                    " for 11 starters. Bid the base price or raise by 10M, 25M or 50M. Each lot lasts 15s, resetting to 8s per bid. Passing is final for that lot.",
                ],
                [
                  "03 · Build your XI",
                  "Bid limits reserve only the cheapest remaining opening prices for the starters you still need. Buy at least 11 players. After 40 lots, unsold players return once. Fresh wildcards then arrive in batches of up to 12. Only unsold players return after the database runs out. Short squads forfeit only if they can no longer afford to finish.",
                ],
                [
                  "04 · Set tactics",
                  "You share 60s and both must lock an XI. " +
                    (mode === "Football"
                      ? "Match players to roles, link clubs and nations and field a keeper."
                      : "Pick a keeper, five bowlers and a left-right top order. Save finishers for late overs."),
                ],
                [
                  "05 · Watch the match",
                  "Watch the simulation live or both vote to skip. Share the verdict card or start a fresh auction.",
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
            <p>Leaving ends your session. A host leaving closes the room.</p>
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
