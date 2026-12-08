import { describe, expect, it } from "vitest";
import { BACKUP_VERSION } from "@/lib/export/user-backup";

describe("user backup contract", () => {
  it("uses a stable version marker", () => {
    expect(BACKUP_VERSION).toBe(1);
  });
});
