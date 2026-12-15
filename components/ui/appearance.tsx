"use client";

import { createContext, useContext, useEffect, useSyncExternalStore, type ReactNode } from "react";
import { copy, type Locale } from "@/lib/i18n";

const themeKey = "logic-gates-theme";
const languageKey = "logic-gates-language";
const updateEvent = "logic-gates-appearance";

function subscribe(listener: () => void) {
  window.addEventListener(updateEvent, listener);
  window.addEventListener("storage", listener);
  const preference = window.matchMedia("(prefers-color-scheme: dark)");
  preference.addEventListener("change", listener);
  return () => {
    window.removeEventListener(updateEvent, listener);
    window.removeEventListener("storage", listener);
    preference.removeEventListener("change", listener);
  };
}

let fallbackTheme: string | null = null;
let fallbackLocale: string | null = null;

function theme() {
  let stored = fallbackTheme;
  try { stored = localStorage.getItem(themeKey) ?? stored; } catch { /* Storage can be unavailable. */ }
  return stored === "dark" || stored === "light" ? stored : "system";
}

function locale(): Locale {
  let stored = fallbackLocale;
  try { stored = localStorage.getItem(languageKey) ?? stored; } catch { /* Storage can be unavailable. */ }
  return stored === "en" ? "en" : "id";
}

function write(key: string, value: string) {
  if (key === themeKey) fallbackTheme = value;
  else fallbackLocale = value;
  try { localStorage.setItem(key, value); } catch { /* Keep the preference for this session. */ }
  window.dispatchEvent(new Event(updateEvent));
}

interface Appearance {
  language: Locale;
  isDark: boolean;
  setLanguage: (language: Locale) => void;
  toggleTheme: () => void;
}

const AppearanceContext = createContext<Appearance | undefined>(undefined);

export function AppearanceProvider({ children }: { children: ReactNode }) {
  const language = useSyncExternalStore(subscribe, locale, () => "id" as const);
  const mode = useSyncExternalStore(subscribe, theme, () => "system" as const);
  const systemDark = useSyncExternalStore(subscribe, () => matchMedia("(prefers-color-scheme: dark)").matches, () => false);
  const isDark = mode === "dark" || (mode === "system" && systemDark);

  useEffect(() => {
    document.documentElement.lang = language;
    if (mode === "system") delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = mode;
  }, [language, mode]);

  return (
    <AppearanceContext.Provider value={{ language, isDark,
      setLanguage: (value) => write(languageKey, value), toggleTheme: () => write(themeKey, isDark ? "light" : "dark"),
    }}>
      {children}
    </AppearanceContext.Provider>
  );
}

export function useAppearance() {
  const appearance = useContext(AppearanceContext);
  if (!appearance) throw new Error("An AppearanceProvider is required.");
  return { ...appearance, t: copy[appearance.language] };
}
