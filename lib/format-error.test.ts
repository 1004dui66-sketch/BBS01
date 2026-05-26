import { describe, expect, it } from "vitest";

import { formatSupabaseError } from "@/lib/format-error";

describe("formatSupabaseError", () => {
  it("returns Error message", () => {
    expect(formatSupabaseError(new Error("rls denied"))).toBe("rls denied");
  });

  it("returns object message when present", () => {
    expect(formatSupabaseError({ message: "insert failed" })).toBe(
      "insert failed",
    );
  });

  it("returns fallback for unknown values", () => {
    expect(formatSupabaseError(null)).toBe("Unknown error");
  });
});
