import { beforeEach, describe, expect, it, vi } from "vitest";

import { loadReadableItem } from "@/lib/item-access";
import { getSessionUserId } from "@/lib/session";
import { getDemoUserId } from "@/lib/workspace-user";

vi.mock("@/lib/session", () => ({ getSessionUserId: vi.fn() }));
vi.mock("@/lib/workspace-user", () => ({ getDemoUserId: vi.fn() }));

const mockSession = vi.mocked(getSessionUserId);
const mockDemo = vi.mocked(getDemoUserId);

// Fake owner-scoped loader: each owner only "has" its own item ids.
const owned: Record<string, string[]> = { user_1: ["own_item"], demo_user: ["demo_item"], user_2: ["other_item"] };
const load = vi.fn(async (ownerId: string, itemId: string) =>
  owned[ownerId]?.includes(itemId) ? { ownerId, itemId } : null,
);

beforeEach(() => {
  mockDemo.mockResolvedValue("demo_user");
});

describe("loadReadableItem", () => {
  it("returns the signed-in user's own item", async () => {
    mockSession.mockResolvedValue("user_1");
    await expect(loadReadableItem("own_item", load)).resolves.toEqual({ ownerId: "user_1", itemId: "own_item" });
    expect(load).toHaveBeenCalledTimes(1);
  });

  it("lets signed-out guests read demo-owned items", async () => {
    mockSession.mockResolvedValue(null);
    await expect(loadReadableItem("demo_item", load)).resolves.toEqual({ ownerId: "demo_user", itemId: "demo_item" });
    expect(load).toHaveBeenCalledWith("demo_user", "demo_item");
  });

  it("lets signed-in users read demo-owned items too", async () => {
    mockSession.mockResolvedValue("user_1");
    await expect(loadReadableItem("demo_item", load)).resolves.toEqual({ ownerId: "demo_user", itemId: "demo_item" });
  });

  it("never returns another user's item", async () => {
    mockSession.mockResolvedValue("user_1");
    await expect(loadReadableItem("other_item", load)).resolves.toBeNull();
    mockSession.mockResolvedValue(null);
    await expect(loadReadableItem("other_item", load)).resolves.toBeNull();
    expect(load).not.toHaveBeenCalledWith("user_2", expect.anything());
  });

  it("returns nothing for guests when the demo isn't seeded", async () => {
    mockSession.mockResolvedValue(null);
    mockDemo.mockResolvedValue(null);
    await expect(loadReadableItem("demo_item", load)).resolves.toBeNull();
    expect(load).not.toHaveBeenCalled();
  });

  it("doesn't query the demo user twice when the demo user is signed in", async () => {
    mockSession.mockResolvedValue("demo_user");
    await expect(loadReadableItem("missing", load)).resolves.toBeNull();
    expect(load).toHaveBeenCalledTimes(1);
  });
});
