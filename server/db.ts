// import { drizzle } from "drizzle-orm/node-postgres";
// import pg from "pg";
import * as schema from "@shared/schema";

// const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  console.warn(
    "DATABASE_URL is not set. Falling back to in-memory storage.",
  );
}

// export const pool = new Pool({ connectionString: process.env.DATABASE_URL });
// export const db = drizzle(pool, { schema });
export const db = null as any;
