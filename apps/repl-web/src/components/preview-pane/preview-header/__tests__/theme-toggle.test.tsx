import { ThemeButton, ThemeIcon } from "design-ui";
import { describe, expect, it, vi } from "vitest";
import { ThemeToggle } from "../theme-toggle";

describe("preview header theme toggle", () => {
  it("composes the shared icon-only control without a theme provider", () => {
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
      onClick,
    });
    expect(button.props).not.toHaveProperty("aria-label");
    expect(button.props).not.toHaveProperty("title");
    expect(button.props.children.type).toBe(ThemeIcon);
    expect(button.props.children.props.size).toBe(16);
  });
});
