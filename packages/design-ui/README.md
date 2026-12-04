# design-ui

`design-ui` ships its TypeScript source. Its root entry point exports
`AgentConnectionDialog` and its props, handle, and state types. The host supplies
`state`, `enabled`, `connect`, and `disconnect` and opens the dialog through its
React 19 ref.

The consuming app's Vite build (or an equivalent bundler) must process the
package's TS/TSX and CSS Module imports. There is no package build and no
separate global stylesheet to import. The app supplies React 19.

## Host styling

Set these custom properties where the dialog can inherit them:

- Surfaces: `--color-surface-background-secondary`,
  `--color-surface-background-tertiary`, `--color-surface-background-inverse-primary`,
  `--color-surface-background-inverse-secondary`
- Text: `--color-surface-foreground-primary`, `--color-surface-foreground-secondary`,
  `--color-surface-foreground-inverse`
- Borders: `--color-surface-border-subtle`, `--color-surface-border-strong`
- Status: `--color-syntax-green`, `--color-syntax-orange`
- Button: `--editor-border`, `--editor-focus`, `--editor-comment`

For the REPL appearance, supply the same base font, line height, foreground
color, and dark color scheme. Its reset uses `border-box` sizing, removes default
margins except on the native dialog, makes form controls inherit the font, and
renders SVGs as blocks. This package does not apply those resets globally.

Run `pnpm --filter design-ui check` from the workspace root to type-check the
source. To verify distribution, run `pnpm pack --pack-destination <temp-dir>`
from this package and inspect the archive. When integrating into an app, test
its production build with both a `workspace:*` dependency and the packed `.tgz`
installed in a separate consumer, so the workspace link can't hide missing files.
