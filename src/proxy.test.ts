import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { encryptSession, SESSION_COOKIE } from "@/lib/session";
import { LOCALE_COOKIE } from "@/i18n/config";
import { proxy } from "@/proxy";

function request(
  path: string,
  options: { headers?: Record<string, string>; cookies?: Record<string, string> } = {},
) {
  const headers = new Headers(options.headers);
  const cookie = Object.entries(options.cookies ?? {})
    .map(([name, value]) => `${name}=${value}`)
    .join("; ");
  if (cookie) headers.set("cookie", cookie);
  return new NextRequest(new URL(path, "https://example.test"), { headers });
}

function location(response: Response) {
  return response.headers.get("location");
}

describe("proxy locale redirects", () => {
  it("sends / to /ar when the browser asks for Arabic", async () => {
    const response = await proxy(request("/", { headers: { "accept-language": "ar-SA,ar;q=0.9" } }));

    expect(response.status).toBe(307);
    expect(location(response)).toBe("https://example.test/ar");
  });

  it("lets the NEXT_LOCALE cookie win over the header", async () => {
    const response = await proxy(
      request("/", {
        headers: { "accept-language": "en-US,en;q=0.9" },
        cookies: { [LOCALE_COOKIE]: "ar" },
      }),
    );

    expect(location(response)).toBe("https://example.test/ar");
  });

  it("keeps the path when it adds the locale", async () => {
    const response = await proxy(request("/pricing", { headers: { "accept-language": "ar" } }));

    expect(location(response)).toBe("https://example.test/ar/pricing");
  });

  it("leaves a request that already carries a locale alone", async () => {
    const response = await proxy(request("/en"));

    expect(response.status).toBe(200);
    expect(location(response)).toBeNull();
  });
});

describe("proxy auth redirects", () => {
  it("sends an anonymous /en/dashboard visitor to the login page", async () => {
    const response = await proxy(request("/en/dashboard"));

    expect(response.status).toBe(307);
    const target = new URL(location(response)!);
    expect(target.pathname).toBe("/en/login");
    expect(target.searchParams.get("from")).toBe("/en/dashboard");
  });

  it("sends an anonymous Arabic visitor to the Arabic login page", async () => {
    const response = await proxy(request("/ar/dashboard", { cookies: { [SESSION_COOKIE]: "not-a-token" } }));

    expect(location(response)).toBe("https://example.test/ar/login?from=%2Far%2Fdashboard");
  });

  it("sends a signed-in visitor away from the login page", async () => {
    const token = await encryptSession({ userId: "u1", role: "member" });
    const response = await proxy(request("/en/login", { cookies: { [SESSION_COOKIE]: token } }));

    expect(response.status).toBe(307);
    expect(location(response)).toBe("https://example.test/en/dashboard");
  });

  it("lets a signed-in visitor into the dashboard", async () => {
    const token = await encryptSession({ userId: "u1", role: "admin" });
    const response = await proxy(request("/en/dashboard", { cookies: { [SESSION_COOKIE]: token } }));

    expect(response.status).toBe(200);
    expect(location(response)).toBeNull();
  });

  it("does not protect other sections", async () => {
    const response = await proxy(request("/en/settings/password" ));

    expect(response.status).toBe(200);
    expect(location(response)).toBeNull();
  });
});
