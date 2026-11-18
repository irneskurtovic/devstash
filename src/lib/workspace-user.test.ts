import { describe, expect, it, vi } from "vitest";

import { DEMO_USER_EMAIL } from "@/lib/demo-account";
import { requireUserId } from "@/lib/session";
import { getDemoUserId, getWorkspaceUserId } from "@/lib/workspace-user";

const findUnique = vi.fn();
vi.mock("@/lib/prisma", () => ({ prisma: { user: { findUnique: (...args: unknown[]) => findUnique(...args) } } }));
vi.mock("@/lib/session", () => ({ requireUserId: vi.fn() }));

const mockRequireUserId = vi.mocked(requireUserId);

describe("getDemoUserId", () => {
  it("looks the demo user up by its reserved email", async () => {
    findUnique.mockResolvedValue({ id: "demo_user" });
    await expect(getDemoUserId()).resolves.toBe("demo_user");
    expect(findUnique).toHaveBeenCalledWith({ where: { email: DEMO_USER_EMAIL }, select: { id: true } });
  });

  it("returns null when the demo isn't seeded", async () => {
    findUnique.mockResolvedValue(null);
    await expect(getDemoUserId()).resolves.toBeNull();
  });
});

describe("getWorkspaceUserId", () => {
  it("uses the signed-in user for the app", async () => {
    mockRequireUserId.mockResolvedValue("user_1");
    await expect(getWorkspaceUserId("app")).resolves.toBe("user_1");
  });

  it("uses the demo user for the demo, without a session", async () => {
    findUnique.mockResolvedValue({ id: "demo_user" });
    await expect(getWorkspaceUserId("demo")).resolves.toBe("demo_user");
    expect(mockRequireUserId).not.toHaveBeenCalled();
  });
});
