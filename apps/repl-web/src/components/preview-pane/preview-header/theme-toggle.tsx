import {
  ThemeButton,
  ThemeIcon,
  useTheme,
  type ThemeButtonProps,
} from "design-ui";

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

/** An icon-only button with a label and tooltip describing the next theme. */
export function ThemeToggle({
  variant = "tertiary",
  ...props
}: ThemeToggleProps) {
  const { nextTheme } = useTheme();
  const label = nextTheme
    ? `Switch to ${nextTheme} theme`
    : "Switch color theme";

  return (
    <ThemeButton
      {...props}
      variant={variant}
      iconOnly
      aria-label={label}
      title={label}
    >
      <ThemeIcon size={16} />
    </ThemeButton>
  );
}
