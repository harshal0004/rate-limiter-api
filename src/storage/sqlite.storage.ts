import db from "../database/db.js";
import type { Storage } from "./storage.interface.js";

export class SQLiteStorage<T> implements Storage<T> {
  private getStatement = db.prepare(`
    SELECT state
    FROM rate_limit
    WHERE client_id = ?
  `);

  private setStatement = db.prepare(`
    INSERT OR REPLACE INTO rate_limit (client_id, state)
    VALUES (?, ?)
  `);

  private deleteStatement = db.prepare(`
    DELETE FROM rate_limit
    WHERE client_id = ?
  `);

  constructor(private namespace: string) {}

  private key(clientId: string): string {
    return `${this.namespace}:${clientId}`;
  }

  get(clientId: string): T | undefined {
    const row = this.getStatement.get(this.key(clientId)) as
      | { state: string }
      | undefined;

    if (!row) {
      return undefined;
    }

    return JSON.parse(row.state) as T;
  }

  set(clientId: string, value: T): void {
    this.setStatement.run(
      this.key(clientId),
      JSON.stringify(value)
    );
  }

  delete(clientId: string): void {
    this.deleteStatement.run(this.key(clientId));
  }
}