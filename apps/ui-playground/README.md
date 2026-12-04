# UI Playground

A TanStack Start workspace app for trying out UI components in isolation. Use
Node.js 24 or newer and the workspace's pnpm version. Run these commands from the
repository root:

```sh
pnpm install
pnpm --filter ui-playground dev
```

Open <http://localhost:3001>. The REPL uses port 3000.

```sh
pnpm --filter ui-playground generate-routes
pnpm --filter ui-playground check
pnpm --filter ui-playground lint
pnpm --filter ui-playground build
```

Run route generation after adding or removing files in `src/routes` and commit
`src/routeTree.gen.ts` with those changes. Formatting uses the root `pnpm format`
command. Nitro writes the production build to `apps/ui-playground/.output`.
