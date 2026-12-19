import { useEffect, useRef, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";

import {
  ArrowRight,
  ArrowLeft,
  DoorOpen,
  ScanSearch,
  ChevronDown,
  Trophy,
  Pause,
  Play,
  Wallet,
  Check,
  ChevronRight,
  CircleHelp,
  Copy,
  Gavel,
  Goal,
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
function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close?: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        close?.();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close?.();
      }}
    >
      <section>
        <div className="row dialog-top mb-5">
          {(title === "Football" || title === "Cricket") && (
            <Mascot mode={title} />
          )}
          <h2>{title}</h2>
          {close && (
            <button aria-label="Close" className="icon" onClick={close}>
              <X />
            </button>
          )}
        </div>
        {children}
      </section>
    </dialog>
  );
}
const standalone = location.protocol === "file:";
import mascots from "./duel.webp";
function Mascot({ mode }: { mode: Mode }) {
  return (
    <span className={"mascot " + mode} aria-hidden="true">
      <img src={mascots} alt="" draggable={false} />
    </span>
  );
}
function Wordmark() {
  return (
    <div className="intro">
      <h1>
        <span>Eleven</span> <em>Duel</em>
        <svg viewBox="0 0 560 150" fill="none" aria-hidden>
          <g
            stroke="#211936"
            strokeWidth="4"
            strokeLinejoin="round"
            strokeLinecap="round"
          >
            <path fill="#ffca32" d="m37 29-34 29 21 2-16 33 42-40-22 1z" />
            <path
              fill="#ff84ae"
              d="M502 26q20 1 27-21 0 23 23 28-22 3-26 24-4-22-24-31Z"
            />
            <path d="M521 71l17-6m-15 18 26 5m-33 9 14 13" />
            <path d="M47 101l-16 10m26 3-8 13" />
          </g>
          <path
            d="M291 132Q363 119 496 122L483 127Q384 127 302 139Z"
            fill="#8754ef"
          />
        </svg>
      </h1>
      <p>Outbid your rival. Build your dream XI.</p>
    </div>
  );
}
function FieldNotes() {
  return (
    <svg
      aria-hidden
      className="field-notes"
      viewBox="0 0 1200 660"
      fill="none"
      stroke="currentColor"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g transform="translate(35,122) rotate(-16)">
        <circle cx="15" cy="14" r="13" />
        <path d="m69 31 18-16m-19-3 17 21M5 96l22-22m-22-1 20 23" />
        <path strokeDasharray="6 10" d="M44 125Q127 106 122 17Q121-61 210-56" />
        <path d="m190-74 24 18-25 11" />
      </g>
      <g transform="translate(992,24) rotate(8)">
        <path
          strokeDasharray="7 10"
          d="M10 5Q132-10 101 54Q79 86 68 58Q61 27 127 46Q187 60 170 147"
        />
        <path d="m156 121 13 30 24-22m-24-112 20-20m-19-2 17 23" />
      </g>
      <path d="M65 479q0 33 34 37-30 2-34 33-2-33-34-37 31-3 34-33zm51 80 8 18m-15-5 21-6M1116 485l31-35-6 32 21-3-42 54 15-48Z" />
    </svg>
  );
}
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
    [copied, setCopied] = useState(false);
  const [screen, setScreen] = useState<"lobby" | "setup" | "join">("lobby");
  const [difficulty, setDifficulty] = useState<Difficulty>("Medium");

  const wait = r.link === "waiting",
    err = r.link === "error";
  const join = (
    <form
      className="join-form"
      onSubmit={(e) => {
        e.preventDefault();
        if (input.length === 4) void r.online(mode, input);
      }}
    >
      <label htmlFor="room-code">Enter the four letters from your host</label>
      <div>
        <input
          id="room-code"
          placeholder="Room code"
          aria-label="Room code"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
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
        <button className="primary" disabled={input.length !== 4}>
          Join <ArrowRight />
        </button>
      </div>
    </form>
  );
  return (
    <main className="lobby">
      <FieldNotes />
      <Wordmark />
      <div className="posters">
        {(["Football", "Cricket"] as const).map((m) => (
          <button
            key={m}
            className={"poster " + m}
            onClick={() => {
              change(m);
              setScreen("setup");
            }}
          >
            <span className="scene">
              <Mascot mode={m} />
            </span>
            <span className="poster-foot">
              <b>{m}</b>
              <span>
                <ArrowRight />
              </span>
            </span>
          </button>
        ))}
      </div>
      {!standalone && (
        <button className="secondary join" onClick={() => setScreen("join")}>
          <DoorOpen />
          Join room
        </button>
      )}
      {screen === "join" && r.link === "home" && (
        <Modal title="Join a room" close={() => setScreen("lobby")}>
          {join}
        </Modal>
      )}
      {screen === "setup" && r.link === "home" && (
        <Modal title={mode} close={() => setScreen("lobby")}>
          <div className="game-menu">
            <h3>
              <Bot />
              Play vs AI
            </h3>
            <div className="levels">
              {difficulties.map((d) => (
                <button
                  key={d}
                  aria-pressed={d === difficulty}
                  onClick={() => setDifficulty(d)}
                >
                  {d}
                </button>
              ))}
            </div>
            <p className="level-tip">
              {
                {
                  Easy: "A relaxed opponent who lets bargains slip.",
                  Medium: "Builds a balanced XI and competes for star players.",
                  Hard: "Targets scarce roles and adapts to your budget.",
                  Impossible:
                    "11 untimed pairs. A perfect bot. One wrong offer can cost you the game.",
                }[difficulty]
              }
            </p>
            <button
              className="primary wide start-solo"
              onClick={() => r.solo(mode, difficulty)}
            >
              Start solo <ArrowRight />
            </button>
            <h3>
              <Users />
              Play with a friend
            </h3>
            {!standalone && (
              <div className="room-actions">
                <button
                  className="secondary"
                  onClick={() => void r.online(mode)}
                >
                  <Plus />
                  Create room
                </button>
                <button className="secondary" onClick={() => setScreen("join")}>
                  <DoorOpen />
                  Join room
                </button>
              </div>
            )}
            <button
              className="local-link wide secondary"
              onClick={() => r.local(mode)}
            >
              <Smartphone /> Pass &amp; Play <span>One device</span>
              <ChevronRight />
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
          {g.shapes[side]} *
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

  function seat(i: number) {
    const { position, player, mismatch } = rows[i];
    const fits =
      g.phase === "auction" &&
      roles.includes(position) &&
      (!player || mismatch);
    const short =
      player && player.name.length > 12
        ? player.name.replace(/^\S+\s+/, "")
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
            <svg className="kit" viewBox="0 0 68 56" aria-hidden>
              <path d="M22 3Q34 10 46 3L57 7 66 22 57 28 54 24V53H14V24L11 28 2 22 11 7Z" />
              <path
                className="collar"
                d="M22 3Q34 23 46 3M4 19l10 6M64 19l-10 6"
              />
            </svg>
            <b>{position}</b>
            {player && <strong>{player.overall}</strong>}
            {roleChoices(g.shapes[side], teamSlots(g, side), i).length > 1 && (
              <ChevronDown />
            )}
            <RolePicker g={g} r={r} side={side} index={i} />
          </div>
        ) : null}
        {player ? (
          <>
            <span className="signing">
              {pitch && <b>{position}</b>}
              {pitch ? short : player.name}
            </span>
            {!pitch && <strong>{player.overall}</strong>}
            {mismatch && (
              <small title="Out of position">{naturalRoles(player)[0]}</small>
            )}
          </>
        ) : pitch ? null : (
          <span>{fits ? "Open" : "—"}</span>
        )}
      </div>
    );
  }
  return (
    <aside className="draft" aria-label="Your squad">
      <div className="row team-title">
        <h2>
          {local ? manager(g, side) + "’s squad" : "Your squad"}{" "}
          <small>
            {total}/{SQUAD_CAP}
          </small>
        </h2>
        {football ? (
          <ShapePicker g={g} r={r} side={side} />
        ) : (
          <span className="tag">{g.pitch}</span>
        )}
      </div>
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
      <div className="tactics-note">
        {rows.some((row) => row.mismatch) ? (
          <span className="mismatch-key">Amber · out of position</span>
        ) : (
          <span>{football ? "Tap ▾ to edit positions" : "T20 squad"}</span>
        )}
        <b>{natural}/11 natural fits</b>
      </div>
      {total > 11 && (
        <div className="bench">
          <h3>Substitutes</h3>
          <div className="players">
            {[11, 12, 13, 14].filter((i) => rows[i].player).map(seat)}
          </div>
        </div>
      )}
    </aside>
  );
}

function BidControls({
  r,
  g,
  side,
  switchSide,
}: ManagerProps & { switchSide: ReactNode }) {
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
        {switchSide}
        <b>
          {sold
            ? g.leader === null
              ? "Unsold"
              : "Lot closed"
            : g.leader === side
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

function ScoutControl({
  g,
  r,
  side,
  open,
}: ManagerProps & { open: Set<string> }) {
  const pending = g.queue.find((q) => q.side === side);
  const left = g.scouts[side];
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
  const ms = g.paused?.left ?? Math.max(0, g.end - r.now),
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
  const [view, setView] = useState<"bid" | "team">("bid");
  const label =
    g.stage === "Auction" || g.stage === "Marquee"
      ? "Lot " + g.mainLot + "/" + MAIN_LOTS
      : g.stage === "Transfers"
        ? "Final transfers"
        : g.stage === "Scout"
          ? "Scout pick"
          : g.stage;
  const focus = g.squads[side].length;
  const open = new Set(groups(g, side).flatMap((line) => line.open));
  const fits = naturalRoles(p).filter((role) => open.has(role));
  const timer = sold ? (
    <span className="stamp" role="status">
      {g.leader === null
        ? "Unsold"
        : r.isLocal
          ? "P" + (g.leader + 1) + " won"
          : g.leader === side
            ? "Signed"
            : "Sold"}
    </span>
  ) : (
    <div
      className="countdown"
      role="timer"
      aria-label={seconds + " seconds left"}
    >
      <svg viewBox="0 0 70 70" aria-hidden>
        <circle cx="35" cy="35" r="32" />
        <circle
          cx="35"
          cy="35"
          r="32"
          pathLength="100"
          strokeDasharray="100"
          strokeDashoffset={100 * (1 - remaining)}
        />
      </svg>
      <strong>
        {seconds}
        <span>s</span>
      </strong>
    </div>
  );
  return (
    <main
      className={
        "auction-room " +
        (urgent ? "closing " : "") +
        (g.stage === "Marquee" ? "marquee " : "") +
        view
      }
    >
      <section className="auction-stage">
        <div className="stage-head row">
          <div className="lot-info">
            <i />
            {label}
            {g.stage === "Marquee" && (
              <span>
                <Spark fill="currentColor" /> Marquee
              </span>
            )}
          </div>
          <div className="stage-tools">
            {!g.recallsStarted && (
              <label className="scouting">
                <ScanSearch />
                <ScoutControl open={open} key={side} g={g} r={r} side={side} />
              </label>
            )}
            <button
              className="team-toggle secondary"
              aria-expanded={view === "team"}
              onClick={() => setView(view === "team" ? "bid" : "team")}
            >
              {view === "team" ? (
                <>
                  <ArrowLeft /> Player
                </>
              ) : (
                <>
                  <Shirt />
                  Squad {focus}/{SQUAD_CAP}
                </>
              )}
            </button>
          </div>
        </div>
        <div className="spotlight">
          <div className="identity" key={p.id}>
            <div className="overall">
              <strong>{p.overall}</strong>
              <span>OVR</span>
            </div>
            <div className="bio">
              <div className="badges">
                {naturalRoles(p).map((t) => (
                  <b key={t}>{t}</b>
                ))}
                <span>{football ? p.nation : p.country}</span>
              </div>
              <h1 className={p.name.length > 18 ? "long-name" : ""}>
                {p.name}
              </h1>
              <p>{desc.filter(Boolean).join(" · ")}</p>
            </div>
            {timer}
          </div>
          <Attributes p={p} />
          <div className="fit-hint">
            <b>
              {sold
                ? g.leader === null
                  ? "Unsold"
                  : g.leader === side
                    ? "Added to squad"
                    : "Rival signed"
                : focus === SQUAD_CAP
                  ? "Squad full"
                  : fits.length
                    ? "Open at " + fits.join(" / ")
                    : "Role covered"}
            </b>
            {!football && <span>{g.pitch}</span>}
          </div>
        </div>
        <div className="finance">
          <div className="price" aria-live="polite">
            <span>
              {sold
                ? g.leader === null
                  ? "Base price"
                  : "Final price"
                : g.bid
                  ? "Current bid"
                  : "Base price"}
            </span>
            <strong>{money(g.mode, price(g))}</strong>
          </div>
          {([side, other(side)] as const).map((s, i) => (
            <div key={s} className={i ? "rival-purse" : "funds"}>
              <span>
                <Wallet />
                {r.isLocal ? manager(g, s) : i ? "Opponent" : "Your budget"}
              </span>
              <strong>{money(g.mode, g.cash[s])}</strong>
              <div className="balance-track">
                <i style={{ width: (100 * g.cash[s]) / BUDGET + "%" }} />
              </div>
            </div>
          ))}
        </div>

        <BidControls
          key={[g.index, g.bid, side].join("-")}
          g={g}
          r={r}
          side={side}
          switchSide={
            r.isLocal ? (
              <button
                className="local-switch"
                disabled={sold || !canAct(other(side))}
                onClick={() => setLocalSide(other(side))}
              >
                {manager(g, side)}
                <ArrowLeftRight />
              </button>
            ) : null
          }
        />
      </section>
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
        <h2 className="eyebrow">
          {football ? <Goal /> : <ListOrdered />}
          {football ? "Starting XI" : "Batting order"}
        </h2>
      </div>
      <div className="lineup-head row">
        {r.isLocal ? (
          <div className="tabs">
            {sides.map((s) => (
              <button
                key={s}
                aria-pressed={s === side}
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
          <span>Your squad</span>
        )}
        {football ? (
          <ShapePicker g={g} r={r} side={side} after={() => select(null)} />
        ) : (
          <span className="tag">{g.pitch}</span>
        )}
      </div>
      <p className="lineup-tip">
        {locked
          ? "Waiting for the other manager."
          : selected === null
            ? "Choose two players to swap, or drag a player to a new slot."
            : "Choose a teammate to swap with " + list[selected].name + "."}
      </p>
      <div className="linegrid">
        <div className="line-list">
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
                aria-pressed={selected === i}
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
        <div>
          <small>Strength</small>
          <strong>{strength.toFixed(2)}</strong>
        </div>
        <Clock r={r} g={g} />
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
            ? "XI locked"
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
  const [homeId, resetHome] = useState(0);
  const [choice, setChoice] = useState<Mode>("Football"),
    [modal, setModal] = useState<"rules" | "leave" | null>(null),
    [dark, setDark] = useState(
      () => document.documentElement.dataset.theme === "dark",
    ),
    [volume, setVolume] = useState(enabled);
  const mode = g?.mode ?? choice;
  const inAuction = g && (g.phase === "auction" || g.phase === "sold");
  const online = r.link === "host" || r.link === "guest";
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
    <div
      data-sport={mode}
      onPointerDown={(e) => {
        const b = (e.target as HTMLElement).closest("button");
        if (b && !b.disabled) {
          if (!b.classList.contains("icon")) play("tap");
        }
      }}
    >
      <header>
        <nav className="row">
          <button
            className="brand"
            aria-label="Eleven Duel home"
            onClick={() => {
              if (g) setModal("leave");
              else {
                r.home();
                resetHome((n) => n + 1);
              }
            }}
          >
            <Trophy className="brand-mark" aria-hidden />
            <span>
              ELEVEN <em>DUEL</em>
            </span>
          </button>
          <div className="flex gap-2 items-center">
            {g && (
              <small className="match-type max-sm:hidden">
                {g.ai ? "AI · " + g.ai : r.isLocal ? "Local" : r.room} · {mode}
              </small>
            )}
            {inAuction && (
              <button
                className="pause-button"
                aria-label="Pause auction"
                onClick={() => r.act(r.me, { type: "pause" })}
              >
                <Pause fill="currentColor" />
                Pause
              </button>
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
              aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
              title={dark ? "Light mode" : "Dark mode"}
              onClick={() => {
                const theme = dark ? "light" : "dark";
                document.documentElement.dataset.theme = theme;
                document
                  .querySelector('meta[name="theme-color"]')
                  ?.setAttribute("content", dark ? "#fff8e9" : "#19172c");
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
                className="icon exit"
                aria-label="Leave game"
                onClick={() => setModal("leave")}
              >
                <LogOut />
              </button>
            )}
          </div>
        </nav>
      </header>
      <div
        className="screen"
        key={!g ? "home" : g.phase === "sold" ? "auction" : g.phase}
      >
        {!g ? (
          <Home key={homeId} mode={mode} change={setChoice} r={r} />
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
      </div>
      {g?.paused && r.link !== "lost" && !modal && (
        <Modal title="Auction paused">
          <div className="intermission">
            <Mascot mode={mode} />
            <h3>{roster[g.pool[g.index]].name}</h3>
            <p>
              {g.phase === "sold"
                ? "Lot closed"
                : g.challenge
                  ? "Your offer is on hold"
                  : money(mode, price(g)) +
                    " · " +
                    Math.ceil(g.paused.left / 1000) +
                    "s remaining"}
            </p>
            {online && (
              <p>
                {g.paused.ready[other(r.me)]
                  ? "Your opponent is ready."
                  : (g.paused.by === r.me
                      ? "You paused. "
                      : "Your opponent paused. ") +
                    "Both managers must be ready to resume."}
              </p>
            )}
            <button
              className="primary wide resume"
              disabled={g.paused.ready[r.me]}
              onClick={() => r.act(r.me, { type: "resume" })}
            >
              <Play fill="currentColor" />
              {online
                ? g.paused.ready[r.me]
                  ? "Waiting for opponent"
                  : "Ready to resume"
                : "Resume auction"}
            </button>
            <div className="row">
              <button className="soft" onClick={() => setModal("rules")}>
                <CircleHelp />
                How to play
              </button>
              <button className="soft exit" onClick={() => setModal("leave")}>
                <LogOut />
                Leave game
              </button>
            </div>
          </div>
        </Modal>
      )}
      {modal === "rules" && (
        <Modal title="How to play" close={() => setModal(null)}>
          <div className="rules">
            {[
              [
                "Game modes",
                standalone
                  ? "Choose your sport and play against AI or take turns bidding on this device."
                  : "Play against AI, host a room and send its link, or play on one screen. The host selects the sport. Keep both tabs open.",
              ],
              [
                "Bidding and passing",
                "Each manager gets " +
                  money(mode, BUDGET) +
                  " for 11 starters. Tap +10M, +25M or +50M to bid the total shown immediately. The hammer bids the base price or the smallest raise. In Pass & Play, tap the manager name to switch turns before bidding. Counterbids switch turns automatically. Each lot lasts 15s, resetting to 8s per bid. Passing is final for that lot.",
              ],
              [
                "Scouting and squads",
                "45 main lots include three surprise stars rated 93+. Buy 11–15 players at your own pace. Your bid limit keeps 20M per missing starter. Choose a position under Scout to add a shared bonus lot. Each manager has three requests, one pending at a time.",
              ],
              [
                "Pausing",
                "Tap Pause in the top bar to freeze the lot and any current bid. In online games, both managers must select Ready to resume. You can read these rules while paused.",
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
                "Set tactics",
                "You share 60s and both must lock an XI. " +
                  (mode === "Football"
                    ? "Open Squad on a phone. Choose your formation above the pitch. Tap a shirt marked with an arrow to change its role. A new formation resets individual edits. Changes carry into the final XI. The clock keeps running."
                    : "Pick a keeper, five bowlers and a left-right top order. Save finishers for late overs."),
              ],
              [
                "Match results",
                "The higher team strength always wins. Equal strengths draw. Watch live or both vote to skip. Share the verdict card or start a fresh auction.",
              ],
            ].map(([t, p]) => (
              <details key={t}>
                <summary>{t}</summary>
                <p>{p}</p>
              </details>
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
  );
}
createRoot(document.getElementById("root")!).render(<App />);
if (!standalone && import.meta.env.PROD && "serviceWorker" in navigator)
  navigator.serviceWorker
    .register("./sw.js", { updateViaCache: "none" })
    .catch(() => {});
