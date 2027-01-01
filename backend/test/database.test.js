import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, before, describe, test } from "node:test";
import {
  openDatabase,
  closeDatabase,
  initializeDatabase,
  runMigrations,
  discoverMigrations,
  DatabaseError,
  MEMORY_DATABASE,
} from "../src/database/index.js";

function makeTempDirectory() {
  return fs.mkdtempSync(path.join(os.tmpdir(), "dentalcare-db-test-"));
}

function writeMigration(directory, name, sql) {
  fs.writeFileSync(path.join(directory, name), sql, "utf8");
}

describe("database connection", () => {
  test("opens an in-memory database with required pragmas", () => {
    const database = openDatabase(MEMORY_DATABASE);

    try {
      assert.equal(database.pragma("foreign_keys", { simple: true }), 1);
      assert.equal(database.pragma("busy_timeout", { simple: true }), 5000);
      assert.equal(database.pragma("synchronous", { simple: true }), 1);
      assert.equal(database.pragma("temp_store", { simple: true }), 2);
    } finally {
      closeDatabase(database);
    }
  });

  test("creates the parent directory and database file", () => {
    const directory = makeTempDirectory();
    const databasePath = path.join(directory, "nested", "clinic.sqlite");
    const database = openDatabase(databasePath);

    try {
      assert.equal(fs.existsSync(databasePath), true);
      assert.equal(database.pragma("journal_mode", { simple: true }), "wal");
    } finally {
      closeDatabase(database);
      fs.rmSync(directory, { recursive: true, force: true });
    }
  });

  test("foreign key constraints are enforced", () => {
    const database = openDatabase(MEMORY_DATABASE);

    try {
      database.exec(`
        CREATE TABLE parent (id INTEGER PRIMARY KEY);
        CREATE TABLE child (
          id INTEGER PRIMARY KEY,
          parent_id INTEGER NOT NULL REFERENCES parent(id)
        );
      `);

      assert.throws(
        () =>
          database.prepare("INSERT INTO child (parent_id) VALUES (?)").run(999),
        /FOREIGN KEY constraint failed/,
      );
    } finally {
      closeDatabase(database);
    }
  });

  test("throws a DatabaseError when the database cannot be opened", () => {
    const directory = makeTempDirectory();
    // A directory at the target path cannot be opened as a SQLite file.
    const databasePath = path.join(directory, "blocked.sqlite");
    fs.mkdirSync(databasePath);

    try {
      assert.throws(
        () => openDatabase(databasePath),
        (error) =>
          error instanceof DatabaseError &&
          error.code === "DATABASE_OPEN_ERROR",
      );
    } finally {
      fs.rmSync(directory, { recursive: true, force: true });
    }
  });
});

describe("migrations", () => {
  let directory;

  before(() => {
    directory = makeTempDirectory();
  });

  after(() => {
    fs.rmSync(directory, { recursive: true, force: true });
  });

  test("discovers migration files in sorted order and ignores other files", () => {
    const migrations = makeTempDirectory();

    try {
      writeMigration(migrations, "002_second.sql", "SELECT 1;");
      writeMigration(migrations, "001_first.sql", "SELECT 1;");
      writeMigration(migrations, "README.md", "not a migration");
      writeMigration(migrations, ".gitkeep", "");

      assert.deepEqual(discoverMigrations(migrations), [
        "001_first.sql",
        "002_second.sql",
      ]);
    } finally {
      fs.rmSync(migrations, { recursive: true, force: true });
    }
  });

  test("applies pending migrations once and records them", () => {
    const migrations = makeTempDirectory();

    try {
      writeMigration(
        migrations,
        "001_create_notes.sql",
        "CREATE TABLE notes (id INTEGER PRIMARY KEY, body TEXT NOT NULL);",
      );
      writeMigration(
        migrations,
        "002_create_tags.sql",
        "CREATE TABLE tags (id INTEGER PRIMARY KEY, label TEXT NOT NULL UNIQUE);",
      );

      const { database, migrations: firstRun } = initializeDatabase({
        databasePath: MEMORY_DATABASE,
        migrationsDirectory: migrations,
      });

      try {
        assert.deepEqual(firstRun.applied, [
          "001_create_notes.sql",
          "002_create_tags.sql",
        ]);

        const tables = database
          .prepare(
            "SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name",
          )
          .all()
          .map((row) => row.name);
        assert.ok(tables.includes("notes"));
        assert.ok(tables.includes("tags"));
        assert.ok(tables.includes("schema_migrations"));

        const recorded = database
          .prepare("SELECT name FROM schema_migrations ORDER BY name")
          .all()
          .map((row) => row.name);
        assert.deepEqual(recorded, [
          "001_create_notes.sql",
          "002_create_tags.sql",
        ]);

        const secondRun = runMigrations(database, migrations);
        assert.deepEqual(secondRun.applied, []);
        assert.deepEqual(secondRun.skipped, [
          "001_create_notes.sql",
          "002_create_tags.sql",
        ]);
      } finally {
        closeDatabase(database);
      }
    } finally {
      fs.rmSync(migrations, { recursive: true, force: true });
    }
  });

  test("rolls back a failed migration and does not record it", () => {
    const migrations = makeTempDirectory();

    try {
      writeMigration(
        migrations,
        "001_good.sql",
        "CREATE TABLE kept (id INTEGER PRIMARY KEY);",
      );
      writeMigration(
        migrations,
        "002_broken.sql",
        "CREATE TABLE partial (id INTEGER PRIMARY KEY); INSERT INTO missing_table VALUES (1);",
      );

      assert.throws(
        () =>
          initializeDatabase({
            databasePath: MEMORY_DATABASE,
            migrationsDirectory: migrations,
          }),
        (error) =>
          error instanceof DatabaseError && error.code === "MIGRATION_FAILED",
      );

      // Remove the broken migration and re-initialise to confirm the first
      // migration still applies cleanly on its own.
      fs.renameSync(
        path.join(migrations, "002_broken.sql"),
        path.join(migrations, "002_broken.sql.bak"),
      );

      const { database } = initializeDatabase({
        databasePath: MEMORY_DATABASE,
        migrationsDirectory: migrations,
      });

      try {
        assert.deepEqual(
          database
            .prepare("SELECT name FROM schema_migrations")
            .all()
            .map((row) => row.name),
          ["001_good.sql"],
        );

        const tables = database
          .prepare("SELECT name FROM sqlite_master WHERE type = 'table'")
          .all()
          .map((row) => row.name);
        assert.ok(tables.includes("kept"));
        assert.equal(tables.includes("partial"), false);
      } finally {
        closeDatabase(database);
      }
    } finally {
      fs.rmSync(migrations, { recursive: true, force: true });
    }
  });

  test("reports a failed migration as a DatabaseError", () => {
    const migrations = makeTempDirectory();

    try {
      writeMigration(migrations, "001_broken.sql", "SELECT * FROM nowhere;");

      assert.throws(
        () =>
          initializeDatabase({
            databasePath: MEMORY_DATABASE,
            migrationsDirectory: migrations,
          }),
        (error) =>
          error instanceof DatabaseError && error.code === "MIGRATION_FAILED",
      );
    } finally {
      fs.rmSync(migrations, { recursive: true, force: true });
    }
  });

  test("the project migrations directory is valid and contains no pending-format errors", () => {
    const migrations = discoverMigrations();

    for (const name of migrations) {
      assert.match(name, /^\d+.*\.sql$/i);
    }

    const { database } = initializeDatabase({ databasePath: MEMORY_DATABASE });

    try {
      const recorded = database
        .prepare("SELECT name FROM schema_migrations")
        .all()
        .map((row) => row.name);
      assert.deepEqual(recorded, migrations);
    } finally {
      closeDatabase(database);
    }
  });
});
