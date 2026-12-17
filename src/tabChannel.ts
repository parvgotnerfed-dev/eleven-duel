// A per-attempt channel for two tabs on the same origin and in the same browser.
// No game packets are sent on the public room discovery channel.
export interface Wire {
  open: boolean;
  metadata: { ticket?: string };
  send(data: unknown): void;
  close(): void;
  on(
    event: "data" | "close" | "open" | "error",
    listener: (data?: unknown) => void,
  ): unknown;
}
export class TabChannel implements Wire {
  open = false;
  readonly metadata: { ticket: string };
  private channel: BroadcastChannel;
  private handlers = new Map<string, (data?: unknown) => void>();
  private exit = () => this.close();
  private closed = false;

  constructor(id: string, ticket: string) {
    this.metadata = { ticket };
    this.channel = new BroadcastChannel(id);
    this.channel.onmessage = ({ data }) => {
      if (data?.type === "accept") this.start();
      else if (data?.type === "leave") this.close(false);
      else if (data?.type === "data" && this.open)
        this.handlers.get("data")?.(data.body);
    };
    window.addEventListener("pagehide", this.exit);
  }
  on(event: string, listener: (data?: unknown) => void) {
    this.handlers.set(event, listener);
  }
  accept() {
    this.channel.postMessage({ type: "accept" });
    this.start();
  }
  private start() {
    if (this.closed || this.open) return;
    this.open = true;
    this.handlers.get("open")?.();
  }
  send(body: unknown) {
    if (this.open) this.channel.postMessage({ type: "data", body });
  }
  close(notify = true) {
    if (this.closed) return;
    this.closed = true;
    this.open = false;
    if (notify) this.channel.postMessage({ type: "leave" });
    this.channel.close();
    window.removeEventListener("pagehide", this.exit);
    this.handlers.get("close")?.();
  }
}
