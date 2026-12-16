import { describe, expect, it, vi } from "vitest";
import { THEME_STORAGE_KEY } from "../theme-store";
import { setup } from "./support/theme-browser";

describe("theme store", () => {
  it("is neutral until subscribed, then tracks OS changes without persisting", () => {
    const { store, browser, root, localStorage, changeSystem } = setup(
      "invalid",
      true,
    );
    expect(store.getSnapshot()).toBeNull();
    store.toggleTheme();
    expect(browser.matchMedia).not.toHaveBeenCalled();

    const notify = vi.fn();
    const unsubscribe = store.subscribe(notify);
    expect(store.getSnapshot()).toBe("dark");
    expect(browser.matchMedia).toHaveBeenCalledWith(
      "(prefers-color-scheme: dark)",
    );
    expect(root.removeAttribute).toHaveBeenCalledWith("data-scheme");
    changeSystem(false);
    expect(store.getSnapshot()).toBe("light");
    expect(notify).toHaveBeenCalledTimes(2);
    expect(localStorage.setItem).not.toHaveBeenCalled();
    expect(localStorage.removeItem).not.toHaveBeenCalled();
    unsubscribe();
    changeSystem(true);
    expect(notify).toHaveBeenCalledTimes(2);
  });

  it("persists an opposite override and clears it when toggling back to the OS", () => {
    const { store, root, localStorage } = setup();
    store.subscribe(vi.fn());
    store.toggleTheme();
    expect(store.getSnapshot()).toBe("dark");
    expect(root.setAttribute).toHaveBeenCalledWith("data-scheme", "dark");
    expect(localStorage.setItem).toHaveBeenCalledWith(
      THEME_STORAGE_KEY,
      "dark",
    );

    root.removeAttribute.mockClear();
    store.toggleTheme();
    expect(store.getSnapshot()).toBe("light");
    expect(root.removeAttribute).toHaveBeenCalledWith("data-scheme");
    expect(localStorage.removeItem).toHaveBeenCalledWith(THEME_STORAGE_KEY);
  });

  it("keeps a loaded override when the OS matches it, then toggles away", () => {
    const { store, root, localStorage, changeSystem } = setup("dark");
    store.subscribe(vi.fn());
    expect(store.getSnapshot()).toBe("dark");
    expect(root.setAttribute).toHaveBeenCalledWith("data-scheme", "dark");
    changeSystem(true);
    expect(store.getSnapshot()).toBe("dark");
    expect(root.removeAttribute).not.toHaveBeenCalled();
    expect(localStorage.removeItem).not.toHaveBeenCalled();

    store.toggleTheme();
    expect(store.getSnapshot()).toBe("light");
    expect(root.setAttribute).toHaveBeenLastCalledWith("data-scheme", "light");
    expect(localStorage.setItem).toHaveBeenCalledWith(
      THEME_STORAGE_KEY,
      "light",
    );
  });

  it("still toggles and follows the OS when accessing storage throws", () => {
    const { store, browser, changeSystem } = setup();
    Object.defineProperty(browser, "localStorage", {
      get() {
        throw new Error("Storage denied");
      },
    });
    store.subscribe(vi.fn());
    expect(store.getSnapshot()).toBe("light");
    store.toggleTheme();
    expect(store.getSnapshot()).toBe("dark");
    store.toggleTheme();
    expect(store.getSnapshot()).toBe("light");
    changeSystem(true);
    expect(store.getSnapshot()).toBe("dark");
  });
});
