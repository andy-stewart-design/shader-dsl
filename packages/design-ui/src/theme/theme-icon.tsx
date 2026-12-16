import { Path, Svg, type IconProps } from "../components/core/icons/_internal";
import { useTheme } from "./index";

export type ThemeIconProps = Pick<IconProps, "size" | "className">;

/** Shows the destination theme; an empty SVG reserves space until it is known. */
export function ThemeIcon({ size, className }: ThemeIconProps) {
  const { nextTheme } = useTheme();

  return (
    <Svg size={size} className={className} aria-hidden="true" focusable="false">
      {nextTheme === "dark" && (
        <Path d="M20.9 13.3A9 9 0 0 1 10.7 3.1a9 9 0 1 0 10.2 10.2Z" />
      )}
      {nextTheme === "light" && (
        <Path d="M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4" />
      )}
    </Svg>
  );
}
