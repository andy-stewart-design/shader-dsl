# UI Playground

A TanStack Start workspace app for trying out UI components in isolation. Use
Node.js 24 or newer and the workspace's pnpm version. Run these commands from the
repository root:

```sh
pnpm install
pnpm --filter ui-playground dev
```

Open <http://localhost:3001>. The REPL uses port 3000.

The sidebar links to two demos:

- `/agent-connection-dialog`: the agent connection dialog. `/` redirects here.
- `/buttons`: enabled and disabled button variants, plus icon-only and shortcut
  hint examples. The hint does not bind a shortcut.

In the dialog demo, pick a starting state before opening the dialog. You can
change **Connection outcome** only for **Not connected (ready)**. For all other
starting states, any pairing attempt succeeds. Use any non-empty pairing URL to
try the 1.5-second connecting state, success, or failure. Disconnect inside the
dialog and enter the URL again to reconnect. Close the dialog to change or reset
the starting state. The demo does not connect to an agent or save anything.

```sh
pnpm --filter ui-playground generate-routes
pnpm --filter ui-playground check
pnpm --filter ui-playground lint
pnpm --filter ui-playground build
```

To add a demo, create a file in `src/routes`, run route generation, then add the
route to the `demos` list in `src/routes/__root.tsx`. Commit
`src/routeTree.gen.ts` with route additions and removals. Formatting uses the root `pnpm format`
command. Nitro writes the production build to `apps/ui-playground/.output`.
