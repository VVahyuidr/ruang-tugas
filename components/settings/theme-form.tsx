"use client";

import { useState, useTransition } from "react";
import { updateThemeAction } from "@/app/actions/profile";
import { useToast } from "@/components/ui/toast";
import type { ThemePreference } from "@/lib/database.types";

const options: {
  value: ThemePreference;
  label: string;
  description: string;
}[] = [
  {
    value: "system",
    label: "Ikuti sistem",
    description: "Mengikuti pengaturan terang atau gelap perangkat Anda.",
  },
  {
    value: "light",
    label: "Terang",
    description: "Kertas hangat dengan tinta gelap.",
  },
  {
    value: "dark",
    label: "Gelap",
    description: "Latar gelap dengan aksen yang lebih terang.",
  },
];

function applyTheme(theme: ThemePreference) {
  const root = document.documentElement;

  if (theme === "system") {
    delete root.dataset.theme;
    return;
  }

  root.dataset.theme = theme;
}

function restoreTheme(previous: ThemePreference) {
  const root = document.documentElement;
  if (previous === "system") {
    delete root.dataset.theme;
  } else {
    root.dataset.theme = previous;
  }
}

export function ThemeForm({ initialTheme }: { initialTheme: ThemePreference }) {
  const [theme, setTheme] = useState<ThemePreference>(initialTheme);
  const [pending, startTransition] = useTransition();
  const { showToast } = useToast();

  function choose(next: ThemePreference) {
    if (next === theme) {
      return;
    }

    const previous = theme;
    setTheme(next);
    applyTheme(next);

    startTransition(async () => {
      const result = await updateThemeAction(next);
      if (result.status === "error") {
        setTheme(previous);
        restoreTheme(previous);
        showToast(result.message ?? "Tema gagal disimpan.", "error");
        return;
      }
      showToast("Tema disimpan.");
    });
  }

  return (
    <fieldset className="space-y-3" aria-busy={pending || undefined}>
      <legend className="sr-only">Pilihan tema</legend>
      {options.map((option) => (
        <label
          key={option.value}
          className={[
            "flex items-start gap-3 rounded-lg border border-line p-3 transition-colors has-[:checked]:border-accent has-[:checked]:bg-accent-soft",
            pending ? "cursor-not-allowed opacity-60" : "cursor-pointer",
          ].join(" ")}
        >
          <input
            type="radio"
            name="theme"
            value={option.value}
            checked={theme === option.value}
            disabled={pending}
            onChange={() => choose(option.value)}
            className="mt-1 h-4 w-4 accent-[var(--accent)]"
          />
          <span>
            <span className="block text-sm font-semibold text-ink">
              {option.label}
            </span>
            <span className="mt-0.5 block text-[0.8125rem] text-muted">
              {option.description}
            </span>
          </span>
        </label>
      ))}
      <p className="text-[0.8125rem] text-muted" aria-live="polite">
        {pending ? "Menyimpan tema..." : "Tema tersimpan di profil Anda."}
      </p>
    </fieldset>
  );
}
