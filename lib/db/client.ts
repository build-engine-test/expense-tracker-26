import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { MissingDatabaseUrlError } from "./errors";
import * as schema from "./schema";

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  throw new MissingDatabaseUrlError();
}

// Cache the connection on globalThis to survive Next.js hot reloads in dev,
// preventing the Postgres connection pool from being exhausted.
declare global {
  // eslint-disable-next-line no-var
  var __postgresClient: postgres.Sql | undefined;
}

const sql: postgres.Sql =
  globalThis.__postgresClient ??
  postgres(DATABASE_URL, {
    ssl: process.env.NODE_ENV === "production" ? "require" : false,
  });

if (process.env.NODE_ENV !== "production") {
  globalThis.__postgresClient = sql;
}

export const db = drizzle(sql, { schema });

export type Db = typeof db;
