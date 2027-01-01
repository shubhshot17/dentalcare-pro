/**
 * Error raised when the SQLite database cannot be opened, configured, or
 * migrated. Wraps the underlying driver error so callers can show an
 * actionable message without leaking driver internals.
 */
export class DatabaseError extends Error {
  constructor(message, options = {}) {
    super(message, { cause: options.cause });
    this.name = "DatabaseError";
    this.code = options.code ?? "DATABASE_ERROR";
  }
}

export default DatabaseError;
