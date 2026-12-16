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
  const { toggleTheme } = useTheme();

  return (
    <Button
      {...props}
      type={type}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) toggleTheme();
      }}
    />
  );
}
