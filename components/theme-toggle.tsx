"use client";

import { useTransition } from "react";
import { updateThemeAction } from "@/app/actions/profile";
import { buttonClass } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

export function ThemeToggle() {
  const [pending, startTransition] = useTransition();
  const { showToast } = useToast();

  function toggleTheme() {
    const root = document.documentElement;
    const previous = root.dataset.theme;
    const current =
      previous ??
      (window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light");
    const next = current === "dark" ? "light" : "dark";

    root.dataset.theme = next;

    startTransition(async () => {
      const result = await updateThemeAction(next);
      if (result.status === "error") {
        if (previous === undefined) {
          delete root.dataset.theme;
        } else {
          root.dataset.theme = previous;
        }
        showToast(result.message ?? "Tema gagal diganti.", "error");
      }
    });
  }

  return (
    <button
      type="button"
      className={buttonClass("secondary", "small")}
      onClick={toggleTheme}
      disabled={pending}
      aria-busy={pending || undefined}
      aria-label="Ganti tema terang atau gelap"
    >
      <span
        aria-hidden="true"
        className="flex h-3 w-3 overflow-hidden rounded-full border border-current"
      >
        <span className="h-full w-1/2 bg-current" />
        <span className="h-full w-1/2" />
      </span>
      <span className="hidden sm:inline">Ganti tema</span>
    </button>
  );
}
