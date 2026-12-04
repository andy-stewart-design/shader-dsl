import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return (
    <main>
      <h1>UI Playground</h1>
      <p>A workspace app for trying out UI components in isolation.</p>
    </main>
  );
}
