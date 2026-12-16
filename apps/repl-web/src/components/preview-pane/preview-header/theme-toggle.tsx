import { ThemeButton, ThemeIcon, type ThemeButtonProps } from "design-ui";

export type ThemeToggleProps = Omit<
  ThemeButtonProps,
  | "as"
  | "children"
  | "iconOnly"
  | "shorcutKeys"
  | "title"
  | "aria-label"
  | "aria-labelledby"
>;

/** An icon-only theme control for the preview header. */
export function ThemeToggle({
  variant = "tertiary",
  ...props
}: ThemeToggleProps) {
  return (
    <ThemeButton {...props} variant={variant} iconOnly>
      <ThemeIcon size={16} />
    </ThemeButton>
  );
}
