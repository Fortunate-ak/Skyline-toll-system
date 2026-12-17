import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "./password";

describe("local password hashing", () => {
  it("stores a salted hash and verifies only the matching password", async () => {
    const firstHash = await hashPassword("correct-horse-battery");
    const secondHash = await hashPassword("correct-horse-battery");

    expect(firstHash).not.toBe(secondHash);
    await expect(
      verifyPassword("correct-horse-battery", firstHash)
    ).resolves.toBe(true);
    await expect(verifyPassword("wrong-password", firstHash)).resolves.toBe(
      false
    );
  });

  it("rejects malformed stored hashes", async () => {
    await expect(verifyPassword("password", "invalid")).resolves.toBe(false);
  });
});
