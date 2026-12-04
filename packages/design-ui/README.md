# design-ui

`design-ui` ships its TypeScript source. The root entry point is in place but
has no component exports yet.

The consuming app's Vite build (or an equivalent bundler) must process the
package's TS/TSX and CSS Module imports. There is no package build and no
separate global stylesheet to import. The app supplies React 19.

Run `pnpm --filter design-ui check` from the workspace root to type-check the
source. To verify distribution, run `pnpm pack --pack-destination <temp-dir>`
from this package and inspect the archive. Once components are available, test
the app's production build with both a `workspace:*` dependency and the packed
`.tgz` installed in a separate consumer, so the workspace link can't hide
missing files.
