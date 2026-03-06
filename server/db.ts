import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "@shared/schema";
import { getSecret } from "./secrets";

const { Pool } = pg;

let pool: pg.Pool;
let db: ReturnType<typeof drizzle>;

export function initializeDatabase() {
  const databaseUrl = getSecret("DATABASE_URL");
  pool = new Pool({ connectionString: databaseUrl });
  db = drizzle(pool, { schema });
}

export { pool, db };