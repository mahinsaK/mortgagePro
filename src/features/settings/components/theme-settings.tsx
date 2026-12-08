"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";
import {
  getThemeServerSnapshot,
  getThemeSnapshot,
  setThemePreference,
  subscribeToPreferences,
} from "@/components/layout/theme-preference";

const options = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
] as const;

/** Chooses the portal theme for this browser. */
export function ThemeSettings() {
  const preference = useSyncExternalStore(subscribeToPreferences, getThemeSnapshot, getThemeServerSnapshot);

  return (
    <fieldset>
      <legend className="sr-only">Theme</legend>
      <div className="grid grid-cols-3 gap-2">
        {options.map(({ value, label, icon: Icon }) => (
          <label
            className="flex min-h-16 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-[var(--mp-border)] text-sm font-semibold has-[:checked]:border-[var(--mp-primary)] has-[:checked]:bg-[var(--mp-info-bg)] has-[:checked]:text-[var(--mp-info-text)] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--mp-primary)]"
            key={value}
          >
            <input
              checked={preference === value}
              className="sr-only"
              name="theme"
              onChange={() => setThemePreference(value)}
              type="radio"
              value={value}
            />
            <Icon aria-hidden="true" size={18} />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
