import { betterAuth } from "better-auth";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { nextCookies } from "better-auth/next-js";
import { bancoPortal } from "../infra/db";
import * as schema from "../infra/schema";

function criarAuth() {
  const { db } = bancoPortal();
  return betterAuth({
    appName: "gPanosso",
    baseURL: process.env.BETTER_AUTH_URL,
    secret: process.env.BETTER_AUTH_SECRET,
    database: drizzleAdapter(db, { provider: "pg", schema }),
    emailAndPassword: { enabled: true, disableSignUp: true },
    session: { cookieCache: { enabled: false } },
    advanced: { cookiePrefix: "gpanosso" },
    plugins: [nextCookies()],
  });
}

let auth: ReturnType<typeof criarAuth> | undefined;

export function autenticacao() {
  return auth ??= criarAuth();
}
