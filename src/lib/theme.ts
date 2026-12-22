import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark";

// index.html sets data-theme before first paint, using the same key.
const STORAGE_KEY = "theme";
const systemLight = window.matchMedia("(prefers-color-scheme: light)");
const listeners = new Set<() => void>();

export const getTheme = (): Theme =>
  document.documentElement.dataset.theme === "light" ? "light" : "dark";

const applyTheme = (theme: Theme) => {
  document.documentElement.dataset.theme = theme;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", theme === "light" ? "#ffffff" : "#000000");
  listeners.forEach((listener) => listener());
};

// Storage can throw when the browser blocks it; the toggle still works then.
const storedTheme = () => {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
};

export const toggleTheme = () => {
  const theme = getTheme() === "light" ? "dark" : "light";
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Not remembered for the next visit.
  }
  applyTheme(theme);
};

// Follow the system setting until the visitor picks a theme.
systemLight.addEventListener("change", (e) => {
  if (!storedTheme()) applyTheme(e.matches ? "light" : "dark");
});

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export const useTheme = () => useSyncExternalStore(subscribe, getTheme);
