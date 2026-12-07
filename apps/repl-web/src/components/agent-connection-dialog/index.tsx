import {
  AgentConnectionDialog as SharedAgentConnectionDialog,
  type AgentConnectionHandle,
} from "design-ui";
import type { Ref } from "react";
import {
  useAgentActions,
  useAgentConnectionState,
  useAgentEnabled,
} from "#/stores/agent.ts";

export default function AgentConnectionDialog({
  ref,
}: {
  ref: Ref<AgentConnectionHandle>;
}) {
  const state = useAgentConnectionState();
  const enabled = useAgentEnabled();
  const { connect, disconnect } = useAgentActions();

  return (
    <SharedAgentConnectionDialog
      ref={ref}
      state={state}
      enabled={enabled}
      connect={connect}
      disconnect={disconnect}
    />
  );
}

export { AgentConnectionDialog };
export type { AgentConnectionHandle } from "design-ui";
