import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { Locale } from "@/i18n/config";
import { decryptSession, SESSION_COOKIE, type Role } from "./session";
import { findUserById } from "./users";

export type CurrentUser = {
  id: string;
  name: { en: string; ar: string; fr: string };
  email: string;
  role: Role;
};

export async function getCurrentUser(): Promise<CurrentUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const session = await decryptSession(token);
  if (!session) return null;

  const user = await findUserById(session.userId);
  if (!user || user.status === "suspended") return null;

  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

export async function requireUser(locale: Locale) {
  const user = await getCurrentUser();
  if (!user) redirect(`/${locale}/login`);
  return user;
}

export function hasRole(user: CurrentUser, role: Role) {
  return user.role === role;
}
