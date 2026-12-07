import { useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  AgentConnectionDialog,
  Button,
  type AgentConnectionHandle,
  type AgentConnectionState,
} from "design-ui";

export const Route = createFileRoute("/agent-connection-dialog")({
  component: AgentConnectionDialogDemo,
});

const demoClient = { name: "Claude Desktop", version: "1.4.0" };
const disconnected = { status: "disconnected" } satisfies AgentConnectionState;
const readySnapshot = {
  label: "Not connected (ready)",
  state: disconnected,
  enabled: true,
};
const snapshots: {
  label: string;
  state: AgentConnectionState;
  enabled: boolean;
}[] = [
  readySnapshot,
  {
    label: "Not connected (pairing disabled)",
    state: disconnected,
    enabled: false,
  },
  {
    label: "Connecting (stays here)",
    state: { status: "connecting" },
    enabled: true,
  },
  {
    label: "Connected (with session details)",
    state: {
      status: "connected",
      sessionId: "playground-snapshot",
      client: demoClient,
      connectedAt: Date.UTC(2025, 0, 15, 14),
      lastConnectedAt: Date.UTC(2025, 0, 15, 14, 20),
    },
    enabled: true,
  },
  {
    label: "Connection problem (default guidance)",
    state: { status: "error" },
    enabled: true,
  },
];

function AgentConnectionDialogDemo() {
  const dialog = useRef<AgentConnectionHandle>(null);
  const cancelPairing = useRef<(() => void) | null>(null);
  const [snapshot, setSnapshot] =
    useState<(typeof snapshots)[number]>(readySnapshot);
  const [state, setState] = useState(snapshot.state);
  const [dialogKey, setDialogKey] = useState(0);
  const [failWhenReady, setFailWhenReady] = useState(false);
  const canChooseOutcome = snapshot === readySnapshot;
  const pairingFails = canChooseOutcome && failWhenReady;

  useEffect(() => () => cancelPairing.current?.(), []);

  function applySnapshot(next: (typeof snapshots)[number]) {
    cancelPairing.current?.();
    setSnapshot(next);
    setState(next.state);
    // Reset the dialog's own input and validation message as well as its props.
    setDialogKey((key) => key + 1);
  }

  function connect() {
    cancelPairing.current?.();
    setState({ status: "connecting" });
    return new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => {
        cancelPairing.current = null;
        if (pairingFails) {
          setState({
            status: "error",
            guidance:
              "The mock pairing URL was not accepted. Close the dialog and set Connection outcome to Success to try again.",
          });
          reject(new Error("Mock pairing failed"));
        } else {
          setState({
            status: "connected",
            sessionId: "playground-pairing",
            connectedAt: Date.now(),
            client: demoClient,
          });
          resolve();
        }
      }, 1500);
      cancelPairing.current = () => {
        clearTimeout(timer);
        cancelPairing.current = null;
        resolve();
      };
    });
  }

  function disconnect() {
    cancelPairing.current?.();
    setState(disconnected);
  }

  return (
    <>
      <h1 id="agent-demo-title">Agent connection dialog</h1>
      <section aria-labelledby="agent-demo-title" data-mode="elevation">
        <p>
          Choose a starting state before opening the dialog. The connection
          outcome can only be changed for Not connected (ready).
        </p>
        <label>
          Starting state
          <select
            value={snapshot.label}
            onChange={(event) => {
              const next = snapshots.find(
                ({ label }) => label === event.target.value,
              );
              if (next) applySnapshot(next);
            }}
          >
            {snapshots.map(({ label }) => (
              <option key={label}>{label}</option>
            ))}
          </select>
        </label>
        <label>
          Connection outcome
          <select
            disabled={!canChooseOutcome}
            value={pairingFails ? "failure" : "success"}
            onChange={(event) =>
              setFailWhenReady(event.target.value === "failure")
            }
          >
            <option value="success">Success</option>
            <option value="failure">Failure</option>
          </select>
        </label>
        <p>
          Try <code>https://example.invalid/pair/demo</code> in the dialog. The
          displayed outcome applies to any non-empty value. Pairing takes 1.5
          seconds and never contacts a server. To reconnect after disconnecting,
          submit the link again.
        </p>
        <div className="playground-actions">
          <Button variant="primary" onClick={() => dialog.current?.showModal()}>
            Open agent dialog
          </Button>
          <Button variant="tertiary" onClick={() => applySnapshot(snapshot)}>
            Reset to starting state
          </Button>
        </div>
      </section>
      <AgentConnectionDialog
        key={dialogKey}
        ref={dialog}
        state={state}
        enabled={snapshot.enabled}
        connect={connect}
        disconnect={disconnect}
      />
    </>
  );
}
