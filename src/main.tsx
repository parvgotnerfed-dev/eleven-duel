import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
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
  ArrowDownLeft,
  ArrowLeftRight,
  SkipForward,
  Bot,
} from "lucide-react";
import { useRoom, type Room } from "./useRoom";
import {
  BUDGET,
  RAISES,
  difficulties,
  draftBoard,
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
function DraftBoard({
  g,
  side,
  local,
}: {
  g: Game;
  side: Side;
  local: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const rows = draftBoard(g, side),
    p = roster[g.pool[g.index]];
  const roles = naturalRoles(p);
  const n = g.squads[side].length;
  return (
    <aside
      className={expanded ? "draft expanded" : "draft"}
      aria-label="Your squad"
    >
      <div className="row draft-title">
        <h2>
          <Shirt /> {local ? manager(g, side) + " XI" : "Your XI"}
        </h2>
        <b>{Math.min(11, n)}/11</b>
        <button
          className="toggle-squad"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "Compact" : "Names"} <ChevronRight />
        </button>
      </div>
      <div className="row draft-caption">
        <span>
          {g.mode === "Football" ? g.shapes[side] : "Suggested roles"}
        </span>
        <span>OVR</span>
      </div>
      <div className="seats">
        {rows.map(({ position, player, mismatch }, i) => {
          const fits =
            g.phase === "auction" &&
            roles.includes(position) &&
            (!player || mismatch);
          return (
            <Fragment key={i}>
              {i === 11 && (
                <div className="row bench-title">
                  <b>Substitutes</b>
                  <span>{Math.max(0, n - 11)}/2</span>
                </div>
              )}
              <div
                title={player?.name}
                className={[
                  "seat",
                  player ? "taken" : "",
                  fits ? "fits" : "",
                  mismatch ? "unfit" : "",
                ].join(" ")}
              >
                <b>{position}</b>
                {player ? (
                  <>
                    <span>
                      {player.name}{" "}
                      {mismatch || i >= 11 ? (
                        <em>{naturalRoles(player).join("/")}</em>
                      ) : null}
                    </span>
                    <strong>{player.overall}</strong>
                  </>
                ) : (
                  <>
                    <span>{fits ? "Fits here" : "Open"}</span>
                    {fits ? <ArrowDownLeft /> : <span>—</span>}
                  </>
                )}
              </div>
            </Fragment>
          );
        })}
      </div>
      {rows.some((x) => x.mismatch) && (
        <p className="warning">Amber marks an out-of-position player.</p>
      )}
    </aside>
  );
}

function BidControls({ r, g, side }: LiveProps & { side: Side }) {
  const cur = price(g),
    cap = limit(g, side),
    sold = g.phase === "sold";
  const [add, setAdd] = useState<0 | (typeof RAISES)[number]>(
    g.bid ? RAISES[0] : 0,
  );
  const fmt = (v: number) => money(g.mode, v);
  const status = sold
    ? "Lot closed"
    : g.folded[side]
      ? "Passed"
      : g.leader === side
        ? "Bid placed"
        : g.squads[side].length >= 13
          ? "Squad full"
          : !eligible(g, side)
            ? "Budget reserved"
            : "";
  return (
    <section className="bid-pad" aria-label="Bid controls">
      <div className="row limits">
        <span>
          Budget <b>{fmt(g.cash[side])}</b>
        </span>
        <span>
          Max bid <b>{fmt(cap)}</b>
        </span>
      </div>
      <div
        className="raise-options"
        role="group"
        aria-label="Choose a bid increase"
      >
        {!g.bid && (
          <button
            disabled={!!status}
            aria-pressed={add === 0}
            onClick={() => setAdd(0)}
          >
            Base
          </button>
        )}
        {RAISES.map((v) => (
          <button
            key={v}
            disabled={!!status || cur + v > cap}
            aria-pressed={add === v}
            onClick={() => setAdd(v)}
          >
            +{v}M
          </button>
        ))}
      </div>
      <div className="place-order">
        <button
          className="hammer"
          disabled={!!status || cur + add > cap}
          onClick={() => r.act(side, { type: "bid", add, expectedPrice: cur })}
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
        <section className={"spotlight" + (urgent ? " closing" : "")}>
          <div className="row lot-info">
            <span>
              <i />
              {g.stage} · Lot {g.index + 1}
            </span>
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
      <DraftBoard g={g} side={side} local={r.isLocal} />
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
                    " for 11 starters. Choose the base price or a raise, then tap the hammer to confirm the displayed total. On one screen, switch managers with the arrows before opening. Counterbids switch turns automatically. Each lot lasts 15s, resetting to 8s per bid. Passing is final for that lot.",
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
