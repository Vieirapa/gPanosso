import { loadEnvFile } from "node:process";
import { defineConfig } from "drizzle-kit";

if (!process.env.MIGRATION_DATABASE_URL) loadEnvFile(".env");
const url = process.env.MIGRATION_DATABASE_URL;
if (!url) throw new Error("Defina MIGRATION_DATABASE_URL.");

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/infra/schema.ts",
  out: "./migrations",
  dbCredentials: { url },
});
