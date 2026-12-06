import {
  useImperativeHandle,
  useRef,
  useState,
  type Ref,
  type SubmitEvent,
} from "react";
import { Dialog } from "../core/dialog/index.tsx";
import ConnectionDetails from "./connection-details/index.tsx";
import s from "./style.module.css";
import Button from "../core/button/index.tsx";

export type AgentConnectionHandle = { showModal(): void; close(): void };

export type AgentConnectionState =
  | { status: "disconnected" }
  | { status: "connecting" }
  | {
      status: "connected";
      sessionId: string;
      connectedAt?: number;
      lastConnectedAt?: number;
      client?: { name: string; version: string };
    }
  | { status: "error" };

export interface AgentConnectionDialogProps {
  ref: Ref<AgentConnectionHandle>;
  state: AgentConnectionState;
  enabled: boolean;
  connect(pairingLink: string): Promise<void>;
  disconnect(): void;
}

export default function AgentConnectionDialog({
  ref,
  state,
  enabled,
  connect,
  disconnect,
}: AgentConnectionDialogProps) {
  const [pairingLink, setPairingLink] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  const isConnecting = state.status === "connecting";
  const isConnected = state.status === "connected";

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const link = pairingLink.trim();
    if (!link) {
      setMessage("Paste a pairing link before connecting.");
      return;
    }
    setMessage(null);
    setPairingLink("");
    void connect(link).catch(() => {
      setMessage("Needs attention. Check the pairing link and try again.");
    });
  }

  function showModal() {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    setIsDialogOpen(true);
  }

  function handleClose() {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.close();
    setIsDialogOpen(false);
    setMessage(null);
  }

  useImperativeHandle(ref, () => ({ showModal, close: handleClose }), []);

  return (
    <Dialog.Root
      ref={dialogRef}
      aria-label="Agent connection"
      onClose={(event) => {
        // A queued close event can arrive after the dialog has reopened.
        if (!event.currentTarget.open) setIsDialogOpen(false);
      }}
    >
      <Dialog.Header onClose={handleClose}>
        <div className={s.title}>
          <span>Agent</span>
          <span className={s.status} data-status={state.status}>
            {statusText(state.status)}
          </span>
        </div>
      </Dialog.Header>
      <Dialog.Content className={s.content}>
        {!isConnected && (
          <form onSubmit={submit} className={s.form}>
            <label htmlFor="agent-pairing-link" className={s.label}>
              Pairing URL
            </label>
            <div className={s.controls}>
              <input
                id="agent-pairing-link"
                className={s.input}
                value={pairingLink}
                onChange={(event) => setPairingLink(event.target.value)}
                placeholder={enabled ? "http://www.shdr..." : "Preparing…"}
                autoComplete="off"
                spellCheck={false}
                disabled={!enabled || isConnecting}
              />
              <Button
                type="submit"
                disabled={!enabled || isConnecting || pairingLink === ""}
              >
                Connect
              </Button>
            </div>
          </form>
        )}
        {isConnected && (
          <ConnectionDetails
            key={state.sessionId}
            state={state}
            updateElapsedTime={isDialogOpen}
          />
        )}
        {message && (
          <p className={s.message} role="status">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path
                d="M12 7V12M12 16V17M22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12Z"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                vector-effect="non-scaling-stroke"
              />
            </svg>
            {message}
          </p>
        )}
      </Dialog.Content>
      {isConnected && (
        <Dialog.Footer>
          <Button className={s.disconnect} type="button" onClick={disconnect}>
            Disconnect
          </Button>
        </Dialog.Footer>
      )}
    </Dialog.Root>
  );
}

function statusText(status: string) {
  switch (status) {
    case "connecting":
      return "Connecting…";
    case "connected":
      return "Connected";
    case "error":
      return "Needs attention";
    default:
      return "Not connected";
  }
}
