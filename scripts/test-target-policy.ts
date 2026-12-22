// All current database factories pin the owner's development project.
// A new disposable target must have independent identity checks and credentials.
// Never authorize fixture writes based on an empty table or an environment flag.
export function requireDisposableDatabase(): void {
  throw new Error("Fixture writes disabled. No isolated test database is configured.")
}
