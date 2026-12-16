import type { Role } from "./session";

export type User = {
  id: string;
  name: { en: string; ar: string; fr: string };
  email: string;
  role: Role;
  status: "active" | "invited" | "suspended";
  joinedAt: string;
};

/**
 * Demo data so the starter runs with zero setup.
 * Replace with your database (Prisma, Drizzle, Supabase...) and hashed passwords.
 */
export const DEMO_PASSWORD = "demo1234";

const users: User[] = [
  {
    id: "u_1",
    name: { en: "Aisha Rahman", ar: "عائشة رحمن", fr: "Aïcha Rahman" },
    email: "admin@demo.dev",
    role: "admin",
    status: "active",
    joinedAt: "2025-01-14",
  },
  {
    id: "u_2",
    name: { en: "Omar Haddad", ar: "عمر حداد", fr: "Omar Haddad" },
    email: "member@demo.dev",
    role: "member",
    status: "active",
    joinedAt: "2025-03-02",
  },
  {
    id: "u_3",
    name: { en: "Layla Nasser", ar: "ليلى ناصر", fr: "Layla Nasser" },
    email: "layla@demo.dev",
    role: "member",
    status: "invited",
    joinedAt: "2025-06-21",
  },
  {
    id: "u_4",
    name: { en: "Yusuf Karim", ar: "يوسف كريم", fr: "Youssef Karim" },
    email: "yusuf@demo.dev",
    role: "member",
    status: "active",
    joinedAt: "2025-08-09",
  },
  {
    id: "u_5",
    name: { en: "Mariam Saleh", ar: "مريم صالح", fr: "Mariam Saleh" },
    email: "mariam@demo.dev",
    role: "admin",
    status: "suspended",
    joinedAt: "2025-10-30",
  },
];

export async function findUserById(id: string) {
  return users.find((user) => user.id === id) ?? null;
}

export async function verifyCredentials(email: string, password: string) {
  const user = users.find((u) => u.email === email.toLowerCase());
  if (!user || user.status === "suspended" || password !== DEMO_PASSWORD) return null;
  return user;
}

export async function listUsers() {
  return users;
}
