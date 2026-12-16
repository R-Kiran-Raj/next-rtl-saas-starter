"use client";

import { Languages } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";
import { setLocalePreference } from "@/actions/auth";
import { localeMeta, locales, nextLocale, switchLocalePath, type Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";

export function LocaleSwitcher({
  locale,
  label,
  variant = "toggle",
}: {
  locale: Locale;
  label: string;
  variant?: "toggle" | "segmented";
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function change(next: Locale) {
    if (next === locale) return;
    startTransition(async () => {
      await setLocalePreference(next);
      router.replace(`${switchLocalePath(pathname, next)}${window.location.search}`);
    });
  }

  if (variant === "segmented") {
    return (
      <div role="radiogroup" aria-label={label} className="border-border inline-flex rounded-lg border p-1">
        {locales.map((l) => (
          <button
            key={l}
            type="button"
            role="radio"
            aria-checked={l === locale}
            disabled={isPending}
            onClick={() => change(l)}
            className={cn(
              "rounded-md px-4 py-1.5 text-sm font-medium transition",
              l === locale
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {localeMeta[l].label}
          </button>
        ))}
      </div>
    );
  }

  const next = nextLocale(locale);
  return (
    <button
      type="button"
      onClick={() => change(next)}
      disabled={isPending}
      aria-label={label}
      title={label}
      lang={next}
      className="border-border text-muted-foreground hover:bg-muted hover:text-foreground inline-flex h-9 items-center gap-2 rounded-lg border px-3 text-sm font-medium transition disabled:opacity-60"
    >
      <Languages className="size-4" />
      {localeMeta[next].label}
    </button>
  );
}
