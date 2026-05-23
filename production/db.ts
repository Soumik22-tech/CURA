// Database connection setup for Neon PostgreSQL
import { neon } from "@neondatabase/serverless";

/**
 * Returns a configured Neon SQL client.
 * Requires the `DATABASE_URL` environment secret from your Neon dashboard.
 */
export function getDbClient() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL environment variable is missing. Please add it to your environment secrets.");
  }
  return neon(databaseUrl);
}

// Example usage inside an endpoint:
// const sql = getDbClient();
// const users = await sql`SELECT * FROM patient_users WHERE email = ${email}`;
