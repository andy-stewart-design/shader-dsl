export const THEME_STORAGE_KEY = "design-ui-theme";
export const THEMES = ["light", "dark"] as const;
export type Theme = (typeof THEMES)[number];

export function oppositeTheme(theme: Theme) {
  return theme === "light" ? "dark" : "light";
}

type ThemeBrowser = {
  matchMedia(
    query: string,
  ): Pick<
    MediaQueryList,
    "matches" | "addEventListener" | "removeEventListener"
  >;
  localStorage: Pick<Storage, "getItem" | "setItem" | "removeItem">;
  document: {
    documentElement: Pick<HTMLElement, "setAttribute" | "removeAttribute">;
  };
};

export function createThemeStore(
  getBrowser: () => ThemeBrowser = () => window,
) {
  let currentTheme: Theme | null = null;
  let override: Theme | null = null;
  let toggle: (() => void) | undefined;

  return {
    getSnapshot: () => currentTheme,
    subscribe(notify: () => void) {
      const browser = getBrowser();
      const media = browser.matchMedia("(prefers-color-scheme: dark)");
      const root = browser.document.documentElement;
      const systemTheme = () => (media.matches ? "dark" : "light");
      const applyOverride = () => {
        if (override === null) root.removeAttribute("data-scheme");
        else root.setAttribute("data-scheme", override);
      };
      const update = () => {
        const theme = override ?? systemTheme();
        if (theme === currentTheme) return;
        currentTheme = theme;
        notify();
      };

      if (currentTheme === null) {
        try {
          const stored = browser.localStorage.getItem(THEME_STORAGE_KEY);
          override = THEMES.find((theme) => theme === stored) ?? null;
        } catch {
          // Storage may be unavailable; continue with in-memory state.
        }
      }
      applyOverride();
      media.addEventListener("change", update);
      toggle = () => {
        const system = systemTheme();
        const destination = oppositeTheme(override ?? system);
        override = destination === system ? null : destination;
        applyOverride();
        try {
          if (override === null)
            browser.localStorage.removeItem(THEME_STORAGE_KEY);
          else browser.localStorage.setItem(THEME_STORAGE_KEY, override);
        } catch {
          // The visible theme still changes when persistence fails.
        }
        update();
      };
      update();
      return () => {
        media.removeEventListener("change", update);
        toggle = undefined;
      };
    },
    toggleTheme: () => toggle?.(),
  };
}
