import { Children, createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { Button, ThemeButton, ThemeIcon, useTheme } from "../index";

vi.mock("../theme", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../theme")>()),
  useTheme: vi.fn(),
}));

describe("theme controls", () => {
  it("forwards button props and calls the caller before toggling", () => {
    const toggleTheme = vi.fn();
    vi.mocked(useTheme).mockReturnValue({
      currentTheme: "light",
      nextTheme: "dark",
      toggleTheme,
    });
    const ref = createRef<HTMLButtonElement>();
    const onClick = vi.fn(() => expect(toggleTheme).not.toHaveBeenCalled());
    const button = ThemeButton({
      className: "custom",
      children: "Toggle theme",
      ref,
      variant: "primary",
      onClick,
    });

    expect(button.type).toBe(Button);
    expect(button.props).toMatchObject({
      type: "button",
      className: "custom",
      children: "Toggle theme",
      ref,
      variant: "primary",
    });
    const event = new Event("click", { cancelable: true });
    button.props.onClick(event);
    expect(onClick).toHaveBeenCalledWith(event);
    expect(toggleTheme).toHaveBeenCalledOnce();
  });

  it("preserves explicit type and does not toggle a canceled click", () => {
    const toggleTheme = vi.fn();
    vi.mocked(useTheme).mockReturnValue({
      currentTheme: "light",
      nextTheme: "dark",
      toggleTheme,
    });
    const button = ThemeButton({
      type: "submit",
      children: "Toggle theme",
      onClick: (event) => event.preventDefault(),
    });
    expect(button.props.type).toBe("submit");
    button.props.onClick(new Event("click", { cancelable: true }));
    expect(toggleTheme).not.toHaveBeenCalled();
  });

  it("reserves decorative icon space with no destination in the neutral state", () => {
    vi.mocked(useTheme).mockReturnValue({
      currentTheme: null,
      nextTheme: null,
      toggleTheme: vi.fn(),
    });
    const icon = ThemeIcon({ size: 16 });
    expect(icon.props).toMatchObject({
      size: 16,
      "aria-hidden": "true",
      focusable: "false",
    });
    expect(Children.toArray(icon.props.children)).toHaveLength(0);
  });
});
