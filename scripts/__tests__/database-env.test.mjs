// @vitest-environment node
import { describe, expect, it } from "vitest";
import { toPgEnv } from "../lib/database-env.mjs";

describe("toPgEnv", () => {
  it("maps a full connection URL to libpq variables", () => {
    expect(toPgEnv("postgresql://user:p%40ss@db.example.com:6543/postgres")).toEqual({
      PGHOST: "db.example.com",
      PGPORT: "6543",
      PGDATABASE: "postgres",
      PGUSER: "user",
      PGPASSWORD: "p@ss",
      PGSSLMODE: "require",
    });
  });

  it("defaults the port and honours a custom SSL mode", () => {
    const env = toPgEnv("postgres://u:p@localhost/app", "disable");
    expect(env?.PGPORT).toBe("5432");
    expect(env?.PGSSLMODE).toBe("disable");
  });

  it.each([
    ["missing", undefined],
    ["not a URL", "nonsense"],
    ["wrong protocol", "mysql://u:p@h/db"],
    ["no password", "postgres://u@h/db"],
    ["no database", "postgres://u:p@h/"],
  ])("rejects %s", (_, value) => {
    expect(toPgEnv(value)).toBeNull();
  });
});
