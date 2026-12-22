# designer-ui

`designer-ui` ships its TypeScript source. Its root entry point exports `Button`,
`Select`, `AgentConnectionDialog`, and their public types. The host supplies
`state`, `enabled`, `connect`, and `disconnect` and opens the dialog through its
React 19 ref.

Connection failures are controlled by the host. If `connect` rejects, publish
`{ status: "error" }` through `state`; the dialog handles the rejection but does
not infer a failure from it. The error state shows default recovery guidance
unless the host supplies non-blank `guidance`. Pass user-facing plain text, not
raw error messages. Empty-input validation stays local to the dialog.

The consuming app's Vite build (or an equivalent bundler) must process the
package's TS/TSX and CSS Module imports. There is no package build. The app
supplies React 19.

## Select

`Select` is a controlled single-choice field. Pass `options` with readable
`label` strings and unique, stable `value` strings, the selected `value`, and
`onValueChange`. To label the field, pass an `id` matching a visible
`<label htmlFor={...}>`, or supply `aria-label` when there is no visible label.
Set `disabled` to prevent changes while still displaying the selected label.
`SelectProps` and `SelectOption` are available from the package root.
The popup is portaled to `body`, so apply shared theme tokens at document level.

## Host styling

To opt in to the shared global styles, start your app stylesheet with:

```css
@import "designer-ui/main.css";
```

Importing components alone does not load these global styles. The stylesheet
sets an OS-aware color scheme, page background and foreground, system font, and
line height. It sets border-box sizing, removes default margins except on
native dialogs, makes form controls inherit the font, and renders SVGs as blocks.

Add your own `:root` rules after the import to override the defaults, or set
custom properties on a host element to theme the components within it. If you
skip the import, provide your own base styles and set the component tokens where
the components can inherit them:

- Backgrounds: `--ui-color-background`, `--ui-color-background-accent`,
  `--ui-color-background-inverted`
- Text: `--ui-color-foreground-primary`, `--ui-color-foreground-secondary`,
  `--ui-color-foreground-tertiary`, `--ui-color-foreground-accent`
- Text on accent and inverted backgrounds: `--ui-color-on-background-accent`,
  `--ui-color-on-background-inverted`
- Borders and focus outlines: `--ui-color-border`, `--ui-color-border-subtle`,
  `--ui-color-border-strong`

The shared stylesheet also maps these roles for `data-mode` scopes. For
example, `overlay` gives dialogs and popups their own background, and `alert`,
`information`, and `success` supply status colors. If you supply your own
styles instead, provide equivalent mode mappings where those components
need them.

Run `pnpm --filter designer-ui check` from the workspace root to type-check the
source. To verify distribution, run `pnpm pack --pack-destination <temp-dir>`
from this package and inspect the archive. When integrating into an app, test
its production build with both a `workspace:*` dependency and the packed `.tgz`
installed in a separate consumer, so the workspace link can't hide missing files.

In this repository, `repl-web` and `ui-playground` use `design-ui` as a local
workspace alias (`workspace:designer-ui@*`) for the published `designer-ui`
package. Use `designer-ui` in public imports, as shown above.

## Theme state

Mount one `ThemeProvider` per document. `useTheme` exposes `currentTheme`,
`nextTheme`, and `toggleTheme()`. Both theme values are `null` on the server and
through the initial hydration render; `toggleTheme()` does nothing until the
client subscription starts. After that, both values are `light` or `dark`.
The provider uses the existing global stylesheet: it sets `data-scheme` on
`<html>` only for an explicit override. Otherwise CSS follows the OS preference.
The storage key and accepted theme values live in `src/theme/theme-store.ts`.
`ThemeProvider`, `useTheme`, `ThemeButton`, `ThemeIcon`, and their public types
are exported from the package root.

`ThemeButton` uses the shared `Button` styles and native button props. It
normally uses `type="button"` and skips toggling if your `onClick` calls
`preventDefault()`. For ordinary buttons, provide visible text or an accessible
name. With `iconOnly` and neither `aria-label` nor `aria-labelledby`,
`ThemeButton` supplies a label based on the destination: “Switch to light mode”
or “Switch to dark mode.” On the server and during initial hydration, it uses
“Switch color theme.” When the button generates a label, it also uses that label
as the native tooltip unless you provide a `title`. Pass `title=""` to opt out.
Supplying your own ARIA name does not generate a tooltip.

The optional `ThemeIcon` is decorative and shows the theme the button will
switch to. It reserves space without showing a symbol while the initial theme
is unknown. Apps can compose these primitives into their own controls:

```tsx
import { ThemeButton, ThemeIcon, ThemeProvider } from "designer-ui";

function ThemeControl() {
  return (
    <ThemeButton iconOnly>
      <ThemeIcon size={16} />
    </ThemeButton>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <ThemeControl />
    </ThemeProvider>
  );
}
```

To apply a saved override before first paint in an SSR app, render
`themeBootstrapScript` as the contents of a classic inline script early in the
document head. For React document hydration, use `suppressHydrationWarning` on
`<html>` only: the script intentionally adds `data-scheme` there before React
takes over.
