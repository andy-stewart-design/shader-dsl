import {
  HeadContent,
  Link,
  Outlet,
  Scripts,
  createRootRoute,
  linkOptions,
} from "@tanstack/react-router";
import type { ReactNode } from "react";

import appCss from "../styles.css?url";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "UI Playground" },
    ],
    links: [{ rel: "stylesheet", href: appCss }],
  }),
  component: PlaygroundLayout,
  shellComponent: RootDocument,
});

const demos = linkOptions([
  { to: "/agent-connection-dialog", label: "Agent connection dialog" },
  { to: "/buttons", label: "Buttons" },
]);

function PlaygroundLayout() {
  return (
    <div className="playground-layout">
      <aside className="playground-sidebar" data-mode="elevation">
        <header>
          <p>Design UI Components</p>
        </header>
        <nav aria-label="Demos">
          <ul>
            {demos.map(({ label, ...options }) => (
              <li key={options.to}>
                <Link
                  {...options}
                  activeOptions={{ exact: true }}
                  data-mode="overlay"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
      <main className="playground">
        <Outlet />
      </main>
    </div>
  );
}

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}
