"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

type Scheme = "light" | "dark";
const THEME_EVENT = "wakili-theme-change";

function getSystemScheme(): Scheme {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function getEffectiveScheme(): Scheme {
  if (typeof document === "undefined") return "light";
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  const content = meta?.content;
  if (content === "light" || content === "dark") return content;
  return getSystemScheme();
}

function subscribeTheme(callback: () => void) {
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  const onStorage = (e: StorageEvent) => {
    if (e.key === "color-scheme") {
      const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
      if (meta) {
        meta.content = e.newValue === "light" || e.newValue === "dark" ? e.newValue : "light dark";
      }
      callback();
    }
  };

  mq.addEventListener("change", callback);
  window.addEventListener("storage", onStorage);
  window.addEventListener(THEME_EVENT, callback);
  return () => {
    mq.removeEventListener("change", callback);
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(THEME_EVENT, callback);
  };
}

function getServerScheme(): Scheme {
  return "light";
}

export function ThemeToggle() {
  const effective = useSyncExternalStore(
    subscribeTheme,
    getEffectiveScheme,
    getServerScheme
  );

  function handleToggle() {
    const current = getEffectiveScheme();
    const target: Scheme = current === "dark" ? "light" : "dark";
    const system = getSystemScheme();
    const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');

    try {
      if (target === system) {
        localStorage.removeItem("color-scheme");
        if (meta) meta.content = "light dark";
      } else {
        localStorage.setItem("color-scheme", target);
        if (meta) meta.content = target;
      }
    } catch {
      if (meta) meta.content = target;
    }

    window.dispatchEvent(new Event(THEME_EVENT));
  }

  const label = effective === "dark" ? "Switch to Light mode" : "Switch to Dark mode";

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={label}
      title={label}
      className="theme-toggle-btn inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-2.5 py-1.5 text-xs font-bold text-[var(--foreground)] hover:border-[var(--accent)] cursor-pointer"
    >
      <span className="theme-icon-light inline-flex items-center gap-1.5">
        <Sun className="h-4 w-4 text-[var(--gold)]" aria-hidden="true" />
        <span>Light</span>
      </span>
      <span className="theme-icon-dark inline-flex items-center gap-1.5">
        <Moon className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
        <span>Dark</span>
      </span>
    </button>
  );
}
