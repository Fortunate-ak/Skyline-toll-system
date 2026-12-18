import { describe, expect, it } from "vitest";
import { ZIMBABWE_TOLLGATES } from "./zimbabweTollgates";

describe("Zimbabwe tollgate locations", () => {
  it("includes the 29 tollgates published by ZINARA with unique IDs and valid coordinates", () => {
    expect(ZIMBABWE_TOLLGATES).toHaveLength(29);
    expect(new Set(ZIMBABWE_TOLLGATES.map(({ id }) => id)).size).toBe(29);

    for (const { latitude, longitude } of ZIMBABWE_TOLLGATES) {
      expect(latitude).toBeGreaterThan(-23);
      expect(latitude).toBeLessThan(-15);
      expect(longitude).toBeGreaterThan(25);
      expect(longitude).toBeLessThan(34);
    }
  });
});
