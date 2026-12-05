import { createFileRoute } from "@tanstack/react-router";
import { Button } from "design-ui";

export const Route = createFileRoute("/buttons")({ component: ButtonsDemo });

const variants = [
  { variant: "primary", label: "Primary" },
  { variant: "secondary", label: "Secondary" },
  { variant: "tertiary", label: "Tertiary" },
] as const;

function ButtonsDemo() {
  return (
    <>
      <h1>Buttons</h1>
      <section aria-labelledby="button-variants">
        <h2 id="button-variants">Variants</h2>
        <p>Use Tab to see the focus style on enabled buttons.</p>
        {variants.map(({ variant, label }) => (
          <div key={variant} className="playground-actions">
            <Button type="button" variant={variant}>
              {label}
            </Button>
            <Button type="button" variant={variant} disabled>
              {label} disabled
            </Button>
          </div>
        ))}
      </section>
      <section aria-labelledby="button-extras">
        <h2 id="button-extras">Icon and shortcut hint</h2>
        <p>The shortcut hint is visual only; it does not bind a shortcut.</p>
        <div className="playground-actions">
          <Button type="button" iconOnly aria-label="Add item">
            <svg
              aria-hidden="true"
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
            >
              <path d="M3 8h10M8 3v10" />
            </svg>
          </Button>
          <Button type="button" shorcutKeys={["Ctrl", "S"]}>
            Save
          </Button>
        </div>
      </section>
    </>
  );
}
