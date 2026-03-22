"use client";

import type { Locale } from "@/lib/types";
import { t } from "@/i18n";

interface HeaderProps {
  locale: Locale;
  onToggleLocale: () => void;
}

export function Header({ locale, onToggleLocale }: HeaderProps) {
  return (
    <header className="border-b border-zinc-800 bg-zinc-950 px-6 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">
            {t(locale, "app.title")}
          </h1>
          <p className="text-sm text-zinc-400">{t(locale, "app.subtitle")}</p>
        </div>
        <button
          onClick={onToggleLocale}
          className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-sm text-zinc-300 hover:bg-zinc-800 transition-colors"
        >
          {t(locale, "language.toggle")}
        </button>
      </div>
    </header>
  );
}
