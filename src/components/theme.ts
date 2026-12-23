import { useSyncExternalStore } from "react";

export type Theme = "paper" | "ink";

const read = (): Theme => (document.documentElement.dataset.theme === "ink" ? "ink" : "paper");
const subscribe = (onChange: () => void) => {
  window.addEventListener("themechange", onChange);
  return () => window.removeEventListener("themechange", onChange);
};

export function setTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem("theme", theme);
  } catch {
    // Private mode or storage disabled: the theme still applies for this visit.
  }
  window.dispatchEvent(new Event("themechange"));
}

export const useTheme = () => useSyncExternalStore(subscribe, read, () => "paper" as Theme);
