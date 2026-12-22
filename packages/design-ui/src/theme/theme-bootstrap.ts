import { THEMES, THEME_STORAGE_KEY } from "./theme-store";

/** Inline this classic script in the document head to apply a saved override before paint. */
export const themeBootstrapScript = `(()=>{try{const theme=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)});if(${JSON.stringify(THEMES)}.includes(theme))document.documentElement.setAttribute("data-scheme",theme)}catch{}})();`;
