export type Theme = "light" | "dark";
export type ThemePreference = Theme | "system";

export const preferencesEvent = "mortgagepro-preferences-change";

export function subscribeToPreferences(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(preferencesEvent, callback);

  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(preferencesEvent, callback);
  };
}

export function getThemeSnapshot(): ThemePreference {
  const savedTheme = window.localStorage.getItem("mortgagepro-theme");
  return savedTheme === "dark" || savedTheme === "light" ? savedTheme : "system";
}

export function getThemeServerSnapshot(): ThemePreference {
  return "system";
}

export function subscribeToSystemTheme(callback: () => void) {
  const query = window.matchMedia("(prefers-color-scheme: dark)");
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

export function getSystemTheme(): Theme {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/** Saves the choice; the portal shell picks it up and applies it. */
export function setThemePreference(next: ThemePreference) {
  document.documentElement.dataset.theme = next === "system" ? getSystemTheme() : next;
  window.localStorage.setItem("mortgagepro-theme", next);
  window.dispatchEvent(new Event(preferencesEvent));
}
