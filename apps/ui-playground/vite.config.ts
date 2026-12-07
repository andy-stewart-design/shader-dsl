import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";

export default defineConfig(({ command }) => ({
  resolve: { tsconfigPaths: true },
  // Keep one React instance for Base UI's store shim and Nitro's renderer
  // in Vite's SSR build. In dev, let Node load React's CommonJS entry.
  environments:
    command === "build"
      ? {
          ssr: {
            resolve: {
              noExternal: ["react", "react-dom", "@tanstack/react-router"],
            },
          },
        }
      : undefined,
  plugins: [nitro(), tanstackStart(), viteReact()],
}));
