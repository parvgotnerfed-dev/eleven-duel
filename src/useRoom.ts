import { useEffect, useRef, useState } from "react";
import type { Peer } from "peerjs";
import { TabChannel, type Wire } from "./tabChannel";
import {
  createGame,
  publicGame,
  update,
  type Action,
  type Game,
  type Difficulty,
} from "./game";
import { aiMove, aiDelay } from "./ai";
import { type Mode, type Side } from "./types";

const roomFromURL = () =>
  new URL(location.href).searchParams.get("room")?.toUpperCase() || "";
const valid = (s: string) => /^[A-Z]{4}$/.test(s);
const code = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) =>
    String.fromCharCode(65 + (b % 26)),
  ).join("");
// Both peers simulate locally. Keep older scoring rules out of new rooms.
const prefix = "eleven-duel-v10-";
type Link =
  | "home"
  | "local"
  | "ai"
  | "hosting"
  | "joining"
  | "waiting"
  | "host"
  | "guest"
  | "lost"
  | "error";
type Packet =
  | { kind: "state"; game: Game; time: number }
  | {
      kind: "move";
      seed: number;
      phase: string;
      index: number;
      round: number;
      revision: number;
      action: Action;
    }
  | { kind: "busy" };
function setURL(room: string) {
  const u = new URL(location.href);
  if (room) u.searchParams.set("room", room);
  else u.searchParams.delete("room");
  if (u.href !== location.href) history.pushState({}, "", u);
}
export function useRoom(loadPeer = () => import("peerjs")) {
  const [link, setLink] = useState<Link>("home"),
    [room, setRoom] = useState(""),
    [error, setError] = useState(""),
    [status, setStatus] = useState("");
  const [game, setGame] = useState<Game | null>(null),
    [now, setNow] = useState(Date.now);
  const current = useRef<Game | null>(null),
    connection = useRef<Wire | null>(null),
    rendezvous = useRef<BroadcastChannel | null>(null),
    candidate = useRef<TabChannel | null>(null),
    peer = useRef<Peer | null>(null),
    epoch = useRef(0),
    offset = useRef(0),
    disconnectedAt = useRef(0),
    botRemaining = useRef(Infinity),
    guest = useRef(false),
    ticket = useRef(""),
    botDue = useRef(Infinity);
  function commit(next: Game) {
    if (current.current === next) return;
    const prev = current.current;
    current.current = next;
    const now = Date.now();
    if (next.paused && !prev?.paused) {
      botRemaining.current = Math.max(0, botDue.current - now);
      botDue.current = Infinity;
    } else if (prev?.paused && !next.paused) {
      botDue.current = now + botRemaining.current;
      setNow(now + offset.current);
    } else if (
      !prev ||
      prev.seed !== next.seed ||
      prev.revision !== next.revision
    )
      botDue.current = next.ai ? now + aiDelay(next.ai) : Infinity;
    setGame(next);
    if (!guest.current && connection.current?.open)
      connection.current.send({
        kind: "state",
        game: publicGame(next),
        time: Date.now(),
      });
  }
  function clearTabs() {
    candidate.current?.close();
    candidate.current = null;
    rendezvous.current?.close();
    rendezvous.current = null;
  }
  function reset() {
    epoch.current++;
    clearTabs();
    connection.current?.close();
    peer.current?.destroy();
    connection.current = null;
    peer.current = null;
    current.current = null;
    botDue.current = Infinity;
    setGame(null);
    setRoom("");
    setError("");
    setStatus("");
    offset.current = 0;
    disconnectedAt.current = 0;
    ticket.current = "";
    guest.current = false;
    setLink("home");
  }
  function home() {
    reset();
    setURL("");
  }
  function local(mode: Mode) {
    home();
    setLink("local");
    commit(createGame(mode));
  }
  function solo(mode: Mode, difficulty: Difficulty) {
    home();
    setLink("ai");
    commit(createGame(mode, undefined, Date.now(), difficulty));
  }
  function act(side: Side, action: Action) {
    const g = current.current;
    if (!g || disconnectedAt.current || (g.ai && side !== 0)) return;
    if (guest.current) {
      if (connection.current?.open)
        connection.current.send({
          kind: "move",
          seed: g.seed,
          phase: g.phase,
          index: g.index,
          round: g.round,
          revision: g.revision,
          action,
        });
      return;
    }
    let next = update(g, side, action);
    if (link === "local" && action.type === "resume" && next.paused)
      next = update(next, side === 0 ? 1 : 0, action);
    if (
      (link === "local" || !!g.ai) &&
      (action.type === "skip" || action.type === "rematch") &&
      g.phase === next.phase
    )
      next = update(next, side === 0 ? 1 : 0, action);
    commit(next);
  }
  async function online(mode: Mode, invite = "", attempt = 0) {
    reset();
    const id = epoch.current,
      isGuest = !!invite,
      c = invite || code();
    guest.current = isGuest;
    setRoom(c);
    setLink(isGuest ? "joining" : "hosting");
    const live = () => epoch.current === id;
    const fail = (msg: string) => {
      if (!live()) return;
      epoch.current++;
      clearTabs();
      peer.current?.destroy();
      setLink("error");
      setError(msg);
    };
    const timeout = window.setTimeout(() => {
      if (live() && !current.current && (isGuest || !peer.current?.open))
        fail(
          "The two players could not establish a direct connection. Keep the host tab open and retry.",
        );
    }, 22000);
    try {
      const { default: Peer, util } = await loadPeer();
      if (!live()) return;
      // Keep PeerJS defaults and offer TCP for networks that filter UDP.
      const options = util
        ? {
            config: {
              iceServers: util.defaultConfig.iceServers.map((server) => ({
                ...server,
                urls: Array.isArray(server.urls)
                  ? server.urls.flatMap((url) =>
                      url.startsWith("turn:") && !url.includes("?")
                        ? [url, url + "?transport=tcp"]
                        : [url],
                    )
                  : server.urls,
              })),
            },
          }
        : undefined;
      const p = isGuest
        ? new Peer(prefix + "guest-" + crypto.randomUUID(), options)
        : new Peer(prefix + c, options);
      peer.current = p;
      function attach(dc: Wire) {
        dc.on("error", () => {
          if (
            !dc.open &&
            !current.current &&
            isGuest &&
            !connection.current?.open
          )
            fail("Could not connect to this room.");
        });
        dc.on("open", () => {
          if (!live() || (isGuest && connection.current?.open)) {
            dc.close();
            return;
          }
          if (!isGuest) {
            const key = dc.metadata?.ticket;
            if (
              typeof key !== "string" ||
              !key ||
              connection.current?.open ||
              (ticket.current && key !== ticket.current)
            ) {
              dc.send({ kind: "busy" });
              window.setTimeout(() => dc.close(), 500);
              return;
            }
            ticket.current = key;
          }
          if (candidate.current && candidate.current !== dc)
            candidate.current.close();
          candidate.current = null;
          connection.current = dc;
          if (!isGuest) {
            const g = current.current;
            setLink("host");
            commit(
              g
                ? {
                    ...g,
                    end:
                      g.end &&
                      g.end +
                        (disconnectedAt.current
                          ? Date.now() - disconnectedAt.current
                          : 0),
                  }
                : createGame(mode),
            );
            disconnectedAt.current = 0;
          }
        });
        dc.on("data", (data) => {
          if (!live()) return;
          const packet = data as Packet;
          if (isGuest && dc === connection.current && packet?.kind === "busy") {
            fail("This room already has two managers.");
            return;
          }
          if (dc !== connection.current) return;
          if (isGuest && packet?.kind === "state" && packet.game) {
            clearTimeout(timeout);
            offset.current = packet.time - Date.now();
            setNow(packet.time);
            setURL(c);
            setLink("guest");
            commit(packet.game);
          } else if (!isGuest && packet?.kind === "move") {
            const g = current.current;
            if (
              g &&
              packet.seed === g.seed &&
              packet.phase === g.phase &&
              packet.index === g.index &&
              packet.round === g.round &&
              packet.action &&
              (g.phase !== "auction" ||
                packet.revision === g.revision ||
                packet.action.type === "pause" ||
                packet.action.type === "scout" ||
                packet.action.type === "shape" ||
                packet.action.type === "position")
            )
              commit(update(g, 1, packet.action));
          }
        });
        dc.on("close", () => {
          if (!live() || dc !== connection.current) return;
          connection.current = null;
          if (!current.current) {
            fail("Room closed before the auction started.");
            return;
          }
          if (current.current.phase === "verdict") {
            setError("Opponent left the room.");
            return;
          }
          disconnectedAt.current = Date.now();
          setLink("lost");
        });
      }
      const channelName = prefix + c;
      let token = "";
      if (isGuest) {
        setStatus("Connecting to the room service…");
        const key = channelName;
        token = sessionStorage.getItem(key) ?? "";
        if (!token) {
          token = crypto.randomUUID();
          sessionStorage.setItem(key, token);
        }
        const guestTicket = token;
        if (typeof window.BroadcastChannel === "function") {
          window.setTimeout(() => {
            if (!live() || connection.current?.open || current.current) return;
            setStatus("Trying a direct connection and nearby tabs…");
            const id = channelName + "-" + crypto.randomUUID();
            const tab = new TabChannel(id, guestTicket);
            candidate.current = tab;
            attach(tab);
            const channel = new BroadcastChannel(channelName);
            channel.postMessage({ id, ticket: guestTicket });
            channel.close();
          }, 5000);
        }
      }
      p.on("connection", (dc) => {
        if (isGuest) dc.close();
        else {
          if (live() && !current.current)
            setStatus("Player 2 found. Connecting…");
          attach(dc);
        }
      });
      p.on("open", () => {
        if (!live()) return;
        if (current.current || connection.current?.open) return;
        if (isGuest) {
          setStatus("Connecting to the host over WebRTC…");
          attach(
            p.connect(prefix + c, {
              reliable: true,
              metadata: { ticket: token },
            }),
          );
        } else {
          if (
            typeof window.BroadcastChannel === "function" &&
            !rendezvous.current
          ) {
            const channel = new BroadcastChannel(channelName);
            rendezvous.current = channel;
            channel.onmessage = ({ data }) => {
              if (
                !live() ||
                typeof data?.id !== "string" ||
                !data.id.startsWith(channelName + "-") ||
                typeof data.ticket !== "string"
              )
                return;
              const tab = new TabChannel(data.id, data.ticket);
              attach(tab);
              tab.accept();
            };
          }
          clearTimeout(timeout);
          setURL(c);
          setLink("waiting");
        }
      });
      p.on("disconnected", () => {
        if (live() && !p.destroyed) {
          try {
            p.reconnect();
          } catch {
            if (!current.current) fail("Signalling unavailable. Try again.");
          }
        }
      });
      p.on("error", (e) => {
        if (!live() || connection.current?.open) return;
        if (e.type === "unavailable-id" && !isGuest && attempt < 4) {
          void online(mode, "", attempt + 1);
          return;
        }
        fail(
          e.type === "peer-unavailable"
            ? "Room not found. Check the code and make sure the host is online."
            : "Could not establish a peer connection. Check your internet or try local play.",
        );
      });
    } catch {
      fail("Unable to start multiplayer. Check your connection.");
    }
  }
  useEffect(() => {
    const route = () => {
      const c = roomFromURL();
      if (valid(c)) void online("Football", c);
      else reset();
    };
    if (valid(roomFromURL())) route();
    window.addEventListener("popstate", route);
    const tick = window.setInterval(() => {
      const g = current.current;
      if (!g || g.paused || disconnectedAt.current || g.phase === "verdict")
        return;
      const t = Date.now() + offset.current;
      setNow(t);
      if (!guest.current && g.end > 0 && t >= g.end)
        commit(update(g, 0, undefined, t));
      else if (g.ai && t >= botDue.current) {
        botDue.current = Infinity;
        const move = aiMove(g);
        if (move) commit(update(g, 1, move, t));
      }
    }, 100);
    return () => {
      window.removeEventListener("popstate", route);
      clearInterval(tick);
      reset();
    };
  }, []);
  return {
    room,
    link,
    error,
    status,
    game,
    now,
    home,
    online,
    local,
    solo,
    act,
    me: (guest.current ? 1 : 0) as Side,
    isLocal: link === "local",
    viaTabs: connection.current instanceof TabChannel,
  };
}
export type Room = ReturnType<typeof useRoom>;
