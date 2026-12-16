import { describe, expect, it } from "vitest";
import { getDirection, isLocale, negotiateLocale, switchLocalePath } from "./config";

describe("negotiateLocale", () => {
  it("falls back to the default locale without a header", () => {
    expect(negotiateLocale(null)).toBe("en");
  });

  it("matches a regional tag to its base language", () => {
    expect(negotiateLocale("ar-SA,ar;q=0.9,en;q=0.8")).toBe("ar");
  });

  it("respects quality values over header order", () => {
    // "de" is not a supported locale, so the best supported tag wins.
    expect(negotiateLocale("de;q=0.9,en;q=0.5,ar;q=0.8")).toBe("ar");
  });

  it("matches French", () => {
    expect(negotiateLocale("fr-FR,fr;q=0.9")).toBe("fr");
  });

  it("ignores languages with q=0", () => {
    expect(negotiateLocale("ar;q=0,de")).toBe("en");
  });
});

describe("switchLocalePath", () => {
  it("replaces an existing locale prefix", () => {
    expect(switchLocalePath("/en/dashboard/users", "ar")).toBe("/ar/dashboard/users");
  });

  it("handles the locale root", () => {
    expect(switchLocalePath("/ar", "en")).toBe("/en");
  });

  it("adds a prefix when missing", () => {
    expect(switchLocalePath("/", "ar")).toBe("/ar");
    expect(switchLocalePath("/pricing", "ar")).toBe("/ar/pricing");
  });
});

describe("locale helpers", () => {
  it("validates locales", () => {
    expect(isLocale("ar")).toBe(true);
    expect(isLocale("fr")).toBe(true);
    expect(isLocale("de")).toBe(false);
    expect(isLocale(undefined)).toBe(false);
  });

  it("returns the writing direction", () => {
    expect(getDirection("ar")).toBe("rtl");
    expect(getDirection("en")).toBe("ltr");
    expect(getDirection("fr")).toBe("ltr");
  });
});

describe("dictionaries", () => {
  // Every locale must carry every key, with the same shape, or a page shows a
  // raw key name in that language.
  function shape(value: unknown, prefix = ""): string[] {
    if (Array.isArray(value)) return [`${prefix}[]:${value.length}`];
    if (value && typeof value === "object") {
      return Object.entries(value as Record<string, unknown>)
        .flatMap(([key, child]) => shape(child, `${prefix}.${key}`))
        .sort();
    }
    return [`${prefix}:${typeof value}`];
  }

  const dictionaries = import.meta.glob("./dictionaries/*.json", { eager: true, import: "default" }) as Record<
    string,
    unknown
  >;

  it("finds the shipped dictionaries", () => {
    expect(Object.keys(dictionaries).sort()).toEqual([
      "./dictionaries/ar.json",
      "./dictionaries/en.json",
      "./dictionaries/fr.json",
    ]);
  });

  it("matches the English shape in every language", () => {
    const english = shape(dictionaries["./dictionaries/en.json"]).sort();
    for (const [file, dictionary] of Object.entries(dictionaries)) {
      expect(shape(dictionary).sort(), file).toEqual(english);
    }
  });
});
