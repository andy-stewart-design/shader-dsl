/// <reference types="node" />

import { runInNewContext } from "node:vm";
import { describe, expect, it } from "vitest";
import { themeBootstrapScript } from "../theme-bootstrap";
import { THEME_STORAGE_KEY, THEMES } from "../theme-store";
import { setup } from "./support/theme-browser";

describe("theme bootstrap", () => {
  it.each(THEMES)("applies a persisted %s override to the root", (theme) => {
    const { browser, localStorage, root } = setup(theme);
    runInNewContext(themeBootstrapScript, browser);
    expect(localStorage.getItem).toHaveBeenCalledWith(THEME_STORAGE_KEY);
    expect(root.setAttribute).toHaveBeenCalledExactlyOnceWith(
      "data-scheme",
      theme,
    );
    expect(browser.matchMedia).not.toHaveBeenCalled();
  });

  it.each([null, "system", "Dark"])(
    "ignores a missing or invalid value (%s)",
    (value) => {
      const { browser, root } = setup(value);
      runInNewContext(themeBootstrapScript, browser);
      expect(root.setAttribute).not.toHaveBeenCalled();
    },
  );

  it("leaves the root alone if storage access throws", () => {
    const { browser, root } = setup();
    Object.defineProperty(browser, "localStorage", {
      get() {
        throw new Error("Storage denied");
      },
    });
    expect(() => runInNewContext(themeBootstrapScript, browser)).not.toThrow();
    expect(root.setAttribute).not.toHaveBeenCalled();
  });
});
