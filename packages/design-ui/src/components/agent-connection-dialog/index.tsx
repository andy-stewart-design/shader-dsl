import {
  useEffect,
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
import IconExclamationCircle from "../core/icons/exclamation-circle/index.tsx";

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
  | {
      status: "error";
      /** Optional user-facing plain text. Do not pass raw errors. */
      guidance?: string;
    };

export interface AgentConnectionDialogProps {
  ref: Ref<AgentConnectionHandle>;
  state: AgentConnectionState;
  enabled: boolean;
  /** Publish an error through state if the connection attempt rejects. */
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
  const [validationMessage, setValidationMessage] = useState<string | null>(
    null,
  );
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  const [announcement, setAnnouncement] = useState<string | null>(null);

  const isConnecting = state.status === "connecting";
  const isConnected = state.status === "connected";

  const guidance =
    state.status === "error"
      ? state.guidance?.trim() ||
        "Check that your agent is running, then try connecting again."
      : null;
  const previous = useRef({ guidance, isDialogOpen });

  useEffect(() => {
    const before = previous.current;
    previous.current = { guidance, isDialogOpen };
    // Opening a dialog with existing guidance is not a new failure.
    if (!isDialogOpen || !before.isDialogOpen || !dialogRef.current?.open)
      return;
    if (guidance !== before.guidance) {
      if (guidance) setAnnouncement(guidance);
      else
        setAnnouncement((message) =>
          message === before.guidance ? null : message,
        );
    }
  }, [guidance, isDialogOpen]);

  function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const link = pairingLink.trim();
    if (!link) {
      const message = "Paste a pairing link before connecting.";
      setValidationMessage(message);
      setAnnouncement(message);
      return;
    }
    setValidationMessage(null);
    setAnnouncement(null);
    setPairingLink("");
    connect(link).catch(() => {
      // The caller reports connection failures through state.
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
    setAnnouncement(null);
    setValidationMessage(null);
  }

  useImperativeHandle(ref, () => ({ showModal, close: handleClose }), []);

  return (
    <Dialog.Root
      ref={dialogRef}
      aria-label="Agent connection"
      onClose={(event) => {
        // A queued close event can arrive after the dialog has reopened.
        if (!event.currentTarget.open) {
          setIsDialogOpen(false);
          setAnnouncement(null);
        }
      }}
    >
      <Dialog.Header onClose={handleClose}>
        <div className={s.title}>
          <span>Agent</span>
          <span className={s.status} data-mode={statusMode(state.status)}>
            {statusText(state.status)}
          </span>
        </div>
      </Dialog.Header>
      {guidance && <Dialog.Banner message={guidance} />}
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
                autoFocus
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
        {validationMessage && (
          <p className={s.message} data-mode="alert">
            <IconExclamationCircle size={16} />
            {validationMessage}
          </p>
        )}
        {isConnected && (
          <ConnectionDetails
            key={state.sessionId}
            state={state}
            updateElapsedTime={isDialogOpen}
          />
        )}
        <div className={s.announcer} role="status">
          {isDialogOpen && announcement}
        </div>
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
      return "Connection problem";
    default:
      return "Not connected";
  }
}

function statusMode(status: string) {
  switch (status) {
    case "connecting":
      return "information";
    case "connected":
      return "success";
    case "error":
      return "alert";
    default:
      return "surface";
  }
}
