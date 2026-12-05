import { useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  AgentConnectionDialog,
  type AgentConnectionHandle,
  type AgentConnectionState,
} from "design-ui";
import { Button } from "design-ui";

export const Route = createFileRoute("/")({ component: Home });

const demoClient = { name: "Claude Desktop", version: "1.4.0" };
const disconnected = { status: "disconnected" } satisfies AgentConnectionState;
const snapshots: {
  label: string;
  state: AgentConnectionState;
  enabled: boolean;
}[] = [
  { label: "Not connected (ready)", state: disconnected, enabled: true },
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
  { label: "Needs attention", state: { status: "error" }, enabled: true },
];

function Home() {
  const dialog = useRef<AgentConnectionHandle>(null);
  const cancelPairing = useRef<(() => void) | null>(null);
  const [snapshot, setSnapshot] = useState(snapshots[0]);
  const [state, setState] = useState(snapshot.state);
  const [dialogKey, setDialogKey] = useState(0);
  const [pairingFails, setPairingFails] = useState(false);

  useEffect(() => () => cancelPairing.current?.(), []);

  function applySnapshot(next: (typeof snapshots)[number]) {
    cancelPairing.current?.();
    setSnapshot(next);
    setState(next.state);
    // Reset the dialog's own input and error message as well as its props.
    setDialogKey((key) => key + 1);
  }

  function connect() {
    cancelPairing.current?.();
    setState({ status: "connecting" });
    return new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => {
        cancelPairing.current = null;
        if (pairingFails) {
          setState({ status: "error" });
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
    <main className="playground">
      <h1>UI Playground</h1>
      <section aria-labelledby="agent-demo-title">
        <h2 id="agent-demo-title">Agent connection dialog</h2>
        <p>
          Choose a starting state and mock outcome before opening the dialog.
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
          Mock pairing outcome
          <select
            value={pairingFails ? "failure" : "success"}
            onChange={(event) =>
              setPairingFails(event.target.value === "failure")
            }
          >
            <option value="success">Success</option>
            <option value="failure">Failure</option>
          </select>
        </label>
        <p>
          Try <code>https://example.invalid/pair/demo</code> in the dialog. Any
          non-empty value works: pairing takes 1.5 seconds and never contacts a
          server. To reconnect after disconnecting, submit the link again.
        </p>
        <div className="playground-actions">
          <Button variant="primary" onClick={() => dialog.current?.showModal()}>
            Open agent dialog
          </Button>
          <Button onClick={() => applySnapshot(snapshot)}>
            Reset to starting state
          </Button>
          <Button variant="tertiary" onClick={() => {}}>
            Fake button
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
    </main>
  );
}
