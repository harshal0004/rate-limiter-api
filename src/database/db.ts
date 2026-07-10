import Database from "better-sqlite3";

const db = new Database("rate-limiter.db");

// Create table on application startup
db.exec(`
  CREATE TABLE IF NOT EXISTS rate_limit (
    client_id TEXT PRIMARY KEY,
    state TEXT NOT NULL
  );
`);

export default db;