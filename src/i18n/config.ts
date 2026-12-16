export const locales = ["en", "ar", "ur"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";

export const LOCALE_COOKIE = "NEXT_LOCALE";

export const localeMeta: Record<Locale, { label: string; dir: "ltr" | "rtl"; numberingSystem: string }> = {
  en: { label: "English", dir: "ltr", numberingSystem: "latn" },
  ar: { label: "العربية", dir: "rtl", numberingSystem: "arab" },
  // Urdu is written right to left and uses Latin digits in Pakistan.
  ur: { label: "اردو", dir: "rtl", numberingSystem: "latn" },
};

export function isLocale(value: string | undefined | null): value is Locale {
  return locales.includes(value as Locale);
}

/** The next locale in the switcher, so one button reaches all of them. */
export function nextLocale(locale: Locale): Locale {
  return locales[(locales.indexOf(locale) + 1) % locales.length];
}

export function getDirection(locale: Locale) {
  return localeMeta[locale].dir;
}

/**
 * Picks the best supported locale from an Accept-Language header,
 * honouring quality values and falling back to the base language (ar-SA -> ar).
 */
export function negotiateLocale(acceptLanguage: string | null): Locale {
  if (!acceptLanguage) return defaultLocale;

  const ranked = acceptLanguage
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().split(";");
      const q = params.find((p) => p.trim().startsWith("q="));
      return { tag: tag.toLowerCase(), q: q ? Number(q.trim().slice(2)) : 1 };
    })
    .filter(({ tag, q }) => tag && !Number.isNaN(q) && q > 0)
    .sort((a, b) => b.q - a.q);

  for (const { tag } of ranked) {
    if (isLocale(tag)) return tag;
    const base = tag.split("-")[0];
    if (isLocale(base)) return base;
  }
  return defaultLocale;
}

/** Replaces (or adds) the locale prefix of a pathname. */
export function switchLocalePath(pathname: string, locale: Locale) {
  const segments = pathname.split("/");
  if (isLocale(segments[1])) {
    segments[1] = locale;
    return segments.join("/") || "/";
  }
  return `/${locale}${pathname === "/" ? "" : pathname}`;
}
