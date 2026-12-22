import {
  createContext,
  useContext,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { createThemeStore, oppositeTheme, type Theme } from "./theme-store";

const ThemeContext = createContext<{
  currentTheme: Theme | null;
  toggleTheme: () => void;
} | null>(null);
const getServerSnapshot = () => null;

export type ThemeProviderProps = { children: ReactNode };

/** Mount one provider per document to manage its root color scheme. */
export function ThemeProvider({ children }: ThemeProviderProps) {
  const [store] = useState(() => createThemeStore());
  // One subscription owns the document attribute and media query listener.
  const currentTheme = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    getServerSnapshot,
  );
  return (
    <ThemeContext.Provider
      value={{ currentTheme, toggleTheme: store.toggleTheme }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

/** Both themes are null on the server and during initial hydration. */
export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used within ThemeProvider");

  const { currentTheme, toggleTheme } = context;
  return {
    currentTheme,
    nextTheme: currentTheme === null ? null : oppositeTheme(currentTheme),
    toggleTheme,
  };
}
