import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";

const { TEST_DATABASE_URL, TEST_MIGRATION_DATABASE_URL, DATABASE_URL, MIGRATION_DATABASE_URL } = process.env;
const banco = (url) => {
  const { host, pathname } = new URL(url);
  return host + pathname;
};

if (!TEST_DATABASE_URL || !TEST_MIGRATION_DATABASE_URL || !DATABASE_URL || !MIGRATION_DATABASE_URL
  || banco(TEST_DATABASE_URL) !== banco(TEST_MIGRATION_DATABASE_URL)
  || [DATABASE_URL, MIGRATION_DATABASE_URL].some((url) => banco(url) === banco(TEST_DATABASE_URL))) {
  throw new Error("Configure um banco de testes separado em TEST_DATABASE_URL e TEST_MIGRATION_DATABASE_URL.");
}

const env = {
  ...process.env,
  GPANOSSO_TEST: "1",
  DATABASE_URL: TEST_DATABASE_URL,
  MIGRATION_DATABASE_URL: TEST_MIGRATION_DATABASE_URL,
  BETTER_AUTH_URL: "http://127.0.0.1:3101",
  BETTER_AUTH_SECRET: randomBytes(32).toString("hex"),
};

for (const args of [
  ["run", "db:migrate"],
  ["run", "db:seed"],
  ["exec", "--", "vitest", "run"],
  ["exec", "--", "playwright", "test"],
]) {
  execFileSync("npm", args, { env, stdio: "inherit" });
}
