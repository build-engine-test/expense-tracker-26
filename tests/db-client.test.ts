import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

describe("lib/db/client - MissingDatabaseUrlError", () => {
  beforeEach(() => {
    // Clear module registry before each test so re-import picks up new env
    vi.resetModules();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("throws MissingDatabaseUrlError with helpful message when DATABASE_URL is unset", async () => {
    vi.stubEnv("DATABASE_URL", "");

    // Import the error class first (it doesn't depend on env)
    const { MissingDatabaseUrlError } = await import("../lib/db/errors");

    // Importing the client with no DATABASE_URL should throw
    await expect(import("../lib/db/client")).rejects.toBeInstanceOf(
      MissingDatabaseUrlError,
    );
  });

  it("thrown error has a helpful descriptive message", async () => {
    vi.stubEnv("DATABASE_URL", "");

    await expect(import("../lib/db/client")).rejects.toMatchObject({
      message: expect.stringContaining("DATABASE_URL"),
    });
  });
});
