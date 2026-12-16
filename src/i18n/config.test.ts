import { describe, expect, it } from "vitest";
import { getDirection, isLocale, localeMeta, negotiateLocale, nextLocale, switchLocalePath } from "./config";

describe("negotiateLocale", () => {
  it("falls back to the default locale without a header", () => {
    expect(negotiateLocale(null)).toBe("en");
  });

  it("matches a regional tag to its base language", () => {
    expect(negotiateLocale("ar-SA,ar;q=0.9,en;q=0.8")).toBe("ar");
  });

  it("respects quality values over header order", () => {
    expect(negotiateLocale("fr;q=0.9,en;q=0.5,ar;q=0.8")).toBe("ar");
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
    expect(isLocale("fr")).toBe(false);
    expect(isLocale(undefined)).toBe(false);
  });

  it("returns the writing direction", () => {
    expect(getDirection("ar")).toBe("rtl");
    expect(getDirection("en")).toBe("ltr");
  });
});

describe("Urdu (#1)", () => {
  it("is a locale, right-to-left, and reachable from an Accept-Language tag", () => {
    expect(isLocale("ur")).toBe(true);
    expect(getDirection("ur")).toBe("rtl");
    expect(negotiateLocale("ur-PK,ur;q=0.9,en;q=0.8")).toBe("ur");
  });

  it("labels itself in Urdu", () => {
    expect(localeMeta.ur.label).toBe("اردو");
  });

  it("keeps the one-button switcher reaching every locale", () => {
    expect(nextLocale("en")).toBe("ar");
    expect(nextLocale("ar")).toBe("ur");
    expect(nextLocale("ur")).toBe("en");
  });
});
