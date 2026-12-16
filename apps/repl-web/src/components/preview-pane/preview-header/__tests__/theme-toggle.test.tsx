import { ThemeButton, ThemeIcon, useTheme } from "design-ui";
import { describe, expect, it, vi } from "vitest";
import { ThemeToggle } from "../theme-toggle";

vi.mock("design-ui", async (importOriginal) => ({
  ...(await importOriginal<typeof import("design-ui")>()),
  useTheme: vi.fn(),
}));

describe("preview header theme toggle", () => {
  it.each([
    [null, null, "Switch color theme"],
    ["light", "dark", "Switch to dark theme"],
    ["dark", "light", "Switch to light theme"],
  ] as const)(
    "labels the icon-only control from %s to %s",
    (currentTheme, nextTheme, label) => {
      vi.mocked(useTheme).mockReturnValue({
        currentTheme,
        nextTheme,
        toggleTheme: vi.fn(),
      });
      const onClick = vi.fn();
      const button = ThemeToggle({
        className: "custom",
        disabled: true,
        onClick,
      });

      expect(button.type).toBe(ThemeButton);
      expect(button.props).toMatchObject({
        className: "custom",
        disabled: true,
        variant: "tertiary",
        iconOnly: true,
        title: label,
        "aria-label": label,
        onClick,
      });
      expect(button.props.children.type).toBe(ThemeIcon);
      expect(button.props.children.props.size).toBe(16);
    },
  );
});
