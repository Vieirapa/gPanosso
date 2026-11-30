import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

export function abrirBanco(connectionString: string) {
  const pool = new Pool({ connectionString, connectionTimeoutMillis: 5000 });
  return { pool, db: drizzle(pool, { schema }) };
}

const globalBanco = globalThis as typeof globalThis & {
  bancoPortal?: ReturnType<typeof abrirBanco>;
};

export function bancoPortal() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Defina DATABASE_URL.");
  return globalBanco.bancoPortal ??= abrirBanco(url);
}
