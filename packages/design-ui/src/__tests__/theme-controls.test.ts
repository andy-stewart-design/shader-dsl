import { Children, createElement, createRef } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Button, ThemeButton, ThemeIcon, useTheme } from "../index";

vi.mock("../theme", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../theme")>()),
  useTheme: vi.fn(),
}));

describe("theme controls", () => {
  beforeEach(() => {
    vi.mocked(useTheme).mockReturnValue({
      currentTheme: "light",
      nextTheme: "dark",
      toggleTheme: vi.fn(),
    });
  });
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

  it.each([
    ["light", "dark", "Switch to dark mode"],
    ["dark", "light", "Switch to light mode"],
    [null, null, "Switch color theme"],
  ] as const)(
    "names the icon-only button from %s to %s",
    (currentTheme, nextTheme, label) => {
      vi.mocked(useTheme).mockReturnValue({
        currentTheme,
        nextTheme,
        toggleTheme: vi.fn(),
      });
      const button = ThemeButton({
        iconOnly: true,
        children: createElement(ThemeIcon),
      });

      expect(button.props).toMatchObject({ "aria-label": label, title: label });
    },
  );

  it.each([
    { "aria-label": "Change appearance" },
    { "aria-labelledby": "appearance-label" },
  ])("preserves a caller's ARIA name without adding a tooltip (%j)", (aria) => {
    const button = ThemeButton({
      ...aria,
      iconOnly: true,
      children: createElement(ThemeIcon),
    });

    expect(button.props).toMatchObject(aria);
    expect(button.props["aria-label"]).toBe(aria["aria-label"]);
    expect(button.props).not.toHaveProperty("title");
  });

  it("leaves visible text to name a button without iconOnly, even with a theme icon", () => {
    const children = createElement(
      "span",
      null,
      createElement(ThemeIcon),
      "Theme",
    );
    const button = ThemeButton({ children });

    expect(button.props.children).toBe(children);
    expect(button.props).not.toHaveProperty("aria-label");
    expect(button.props).not.toHaveProperty("title");
  });

  it.each(["Change appearance", ""])(
    "preserves an explicit title (%j)",
    (title) => {
      const button = ThemeButton({
        iconOnly: true,
        title,
        children: createElement(ThemeIcon),
      });

      expect(button.props).toMatchObject({
        "aria-label": "Switch to dark mode",
        title,
      });
    },
  );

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
