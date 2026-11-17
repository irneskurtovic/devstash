import { describe, expect, it } from "vitest";

import { COLLECTION_FIELD_LIMITS, createCollectionSchema, updateCollectionSchema } from "./collections";

describe("createCollectionSchema", () => {
  it("trims the name and requires it", () => {
    expect(createCollectionSchema.parse({ name: "  React Patterns  " }).name).toBe("React Patterns");
    const result = createCollectionSchema.safeParse({ name: "   " });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe("Name is required");
  });

  it("turns a missing or blank description into null and trims it otherwise", () => {
    expect(createCollectionSchema.parse({ name: "A" }).description).toBeNull();
    expect(createCollectionSchema.parse({ name: "A", description: "   " }).description).toBeNull();
    expect(createCollectionSchema.parse({ name: "A", description: " Hooks " }).description).toBe("Hooks");
  });

  it("limits the name and description length", () => {
    const name = createCollectionSchema.safeParse({ name: "a".repeat(COLLECTION_FIELD_LIMITS.name + 1) });
    expect(name.error?.issues[0]).toMatchObject({ path: ["name"], message: "Name must be at most 100 characters" });

    const description = createCollectionSchema.safeParse({
      name: "A",
      description: "a".repeat(COLLECTION_FIELD_LIMITS.description + 1),
    });
    expect(description.error?.issues[0]).toMatchObject({
      path: ["description"],
      message: "Description must be at most 2,000 characters",
    });

    expect(createCollectionSchema.safeParse({ name: "a".repeat(COLLECTION_FIELD_LIMITS.name) }).success).toBe(true);
  });
});

describe("updateCollectionSchema", () => {
  it("applies the same rules as creating", () => {
    expect(updateCollectionSchema.parse({ name: " Renamed ", description: "  " })).toEqual({
      name: "Renamed",
      description: null,
    });
    expect(updateCollectionSchema.safeParse({ name: "" }).error?.issues[0]?.message).toBe("Name is required");
    expect(
      updateCollectionSchema.safeParse({ name: "a".repeat(COLLECTION_FIELD_LIMITS.name + 1) }).success,
    ).toBe(false);
  });
});
