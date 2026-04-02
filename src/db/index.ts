// ============================================
// Chapter 17: Database Layer
// File: src/db/index.ts
// ============================================
//
// Drizzle ORM client initialization.
// Uses the `postgres` driver (pg alternative) for PostgreSQL connection.
// Singleton pattern — one connection shared across all requests.

import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema/index.js";

// Connection string from environment
const connectionString =
  process.env.POSTGRES_URL ?? "postgresql://postgres:postgres@localhost:5432/mastra";

// Create the postgres.js client (connection pool)
const client = postgres(connectionString);

// Create the Drizzle ORM instance with our schema.
// The schema parameter enables typed query building.
export const db = drizzle(client, { schema });

// Re-export schema for convenience
export { schema };
