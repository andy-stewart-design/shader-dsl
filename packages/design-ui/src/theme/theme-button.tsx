import type { ComponentProps } from "react";
import Button from "../components/core/button";
import { useTheme } from "./index";

export type ThemeButtonProps = ComponentProps<typeof Button<"button">>;

/** A native button that toggles the theme unless the caller cancels the click. */
export function ThemeButton({
  onClick,
  type = "button",
  ...props
}: ThemeButtonProps) {
  const { nextTheme, toggleTheme } = useTheme();
  const label =
    props.iconOnly === true &&
    props["aria-label"] == null &&
    props["aria-labelledby"] == null
      ? nextTheme
        ? `Switch to ${nextTheme} mode`
        : "Switch color theme"
      : undefined;

  return (
    <Button
      {...props}
      {...(label && { "aria-label": label, title: props.title ?? label })}
      type={type}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) toggleTheme();
      }}
    />
  );
}
