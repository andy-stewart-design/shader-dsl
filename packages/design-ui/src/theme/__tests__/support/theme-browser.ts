import { vi } from "vitest";
import { createThemeStore } from "../../theme-store";

export function setup(stored: string | null = null, dark = false) {
  const media = Object.assign(new EventTarget(), { matches: dark });
  const localStorage = {
    getItem: vi.fn(() => stored),
    setItem: vi.fn<() => void>(),
    removeItem: vi.fn<() => void>(),
  };
  const root = {
    setAttribute: vi.fn<() => void>(),
    removeAttribute: vi.fn<() => void>(),
  };
  const browser = {
    matchMedia: vi.fn(() => media),
    localStorage,
    document: { documentElement: root },
  };
  const store = createThemeStore(() => browser);
  return {
    store,
    browser,
    root,
    localStorage,
    changeSystem(dark: boolean) {
      media.matches = dark;
      media.dispatchEvent(new Event("change"));
    },
  };
}
