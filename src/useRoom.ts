import { useEffect, useRef, useState } from "react";
import type { DataConnection, Peer } from "peerjs";
import { createGame, update, type Action, type Game } from "./game";
import { type Mode, type Side } from "./types";

const roomFromURL = () =>
  new URL(location.href).searchParams.get("room")?.toUpperCase() || "";
const valid = (s: string) => /^[A-Z]{4}$/.test(s);
const code = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(4)), (b) =>
    String.fromCharCode(65 + (b % 26)),
  ).join("");
const prefix = "eleven-duel-v1-";
type Link =
  | "home"
  | "local"
  | "hosting"
  | "joining"
  | "waiting"
  | "host"
  | "guest"
  | "lost"
  | "error";
type Packet =
  | { kind: "state"; game: Game; time: number }
  | { kind: "move"; seed: number; phase: string; index: number; action: Action }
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
    [error, setError] = useState("");
  const [game, setGame] = useState<Game | null>(null),
    [now, setNow] = useState(Date.now);
  const current = useRef<Game | null>(null),
    connection = useRef<DataConnection | null>(null),
    peer = useRef<Peer | null>(null),
    epoch = useRef(0),
    offset = useRef(0),
    pause = useRef(0),
    guest = useRef(false),
    ticket = useRef("");
  function commit(next: Game) {
    if (current.current === next) return;
    current.current = next;
    setGame(next);
    if (!guest.current && connection.current?.open)
      connection.current.send({ kind: "state", game: next, time: Date.now() });
  }
  function reset() {
    epoch.current++;
    connection.current?.close();
    peer.current?.destroy();
    connection.current = null;
    peer.current = null;
    current.current = null;
    setGame(null);
    setRoom("");
    setError("");
    offset.current = 0;
    pause.current = 0;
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
  function act(side: Side, action: Action) {
    const g = current.current;
    if (!g || pause.current) return;
    if (guest.current) {
      if (connection.current?.open)
        connection.current.send({
          kind: "move",
          seed: g.seed,
          phase: g.phase,
          index: g.index,
          action,
        });
      return;
    }
    let next = update(g, side, action);
    if (
      link === "local" &&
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
      peer.current?.destroy();
      setLink("error");
      setError(msg);
    };
    const timeout = window.setTimeout(() => {
      if (live() && !current.current && (isGuest || !peer.current?.open))
        fail("Connection timed out. Check the code or try another network.");
    }, 16000);
    try {
      const { default: Peer } = await loadPeer();
      if (!live()) return;
      const p = isGuest ? new Peer() : new Peer(prefix + c);
      peer.current = p;
      function attach(dc: DataConnection) {
        dc.on("error", () => {
          if (!dc.open && !current.current && isGuest)
            fail("Could not connect to this room.");
        });
        dc.on("open", () => {
          if (!live()) {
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
                      g.end + (pause.current ? Date.now() - pause.current : 0),
                  }
                : createGame(mode),
            );
            pause.current = 0;
          }
        });
        dc.on("data", (data) => {
          if (!live()) return;
          const packet = data as Packet;
          if (isGuest && packet?.kind === "busy") {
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
              packet.action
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
          pause.current = Date.now();
          setLink("lost");
        });
      }
      p.on("connection", (dc) => {
        if (isGuest) dc.close();
        else attach(dc);
      });
      p.on("open", () => {
        if (!live()) return;
        if (isGuest) {
          const key = prefix + c;
          let token = sessionStorage.getItem(key);
          if (!token) {
            token = crypto.randomUUID();
            sessionStorage.setItem(key, token);
          }
          attach(
            p.connect(prefix + c, {
              reliable: true,
              metadata: { ticket: token },
            }),
          );
        } else {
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
      if (!g || pause.current || g.phase === "verdict") return;
      const t = Date.now() + offset.current;
      setNow(t);
      if (!guest.current && t >= g.end) commit(update(g, 0));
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
    game,
    now,
    home,
    online,
    local,
    act,
    me: (guest.current ? 1 : 0) as Side,
    isLocal: link === "local",
  };
}
export type Room = ReturnType<typeof useRoom>;
