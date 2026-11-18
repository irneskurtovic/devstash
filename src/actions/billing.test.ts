import { beforeEach, describe, expect, it, vi } from "vitest";

import { auth } from "@/auth";
import { setUserPro } from "@/lib/db/plan";
import type { DemoPlan } from "@/types/billing";

import { setDemoPlan } from "./billing";

vi.mock("@/auth", () => ({ auth: vi.fn() }));
vi.mock("@/lib/db/plan", () => ({ setUserPro: vi.fn() }));

// auth() is overloaded (also a middleware wrapper); tests only use the session form.
const mockAuth = auth as unknown as ReturnType<typeof vi.fn<() => Promise<unknown>>>;
const mockSetPro = vi.mocked(setUserPro);
const signedIn = () => mockAuth.mockResolvedValue({ user: { id: "user_1", isPro: false }, expires: "" });

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("setDemoPlan", () => {
  it("rejects signed-out users without touching the database", async () => {
    mockAuth.mockResolvedValue(null);
    expect(await setDemoPlan("pro")).toEqual({ success: false, data: null, error: "You're not signed in." });
    expect(mockSetPro).not.toHaveBeenCalled();
  });

  it("rejects unknown plans", async () => {
    signedIn();
    const result = await setDemoPlan("enterprise" as DemoPlan);
    expect(result).toEqual({ success: false, data: null, error: "Choose a valid plan." });
    expect(mockSetPro).not.toHaveBeenCalled();
  });

  it("upgrades the signed-in user to Pro", async () => {
    signedIn();
    mockSetPro.mockResolvedValue(true);
    expect(await setDemoPlan("pro")).toEqual({ success: true, data: { isPro: true }, error: null });
    expect(mockSetPro).toHaveBeenCalledWith("user_1", true);
  });

  it("switches the signed-in user back to Free", async () => {
    signedIn();
    mockSetPro.mockResolvedValue(true);
    expect(await setDemoPlan("free")).toEqual({ success: true, data: { isPro: false }, error: null });
    expect(mockSetPro).toHaveBeenCalledWith("user_1", false);
  });

  it("reports a missing account", async () => {
    signedIn();
    mockSetPro.mockResolvedValue(false);
    expect(await setDemoPlan("pro")).toEqual({
      success: false,
      data: null,
      error: "Your account could not be found.",
    });
  });

  it("returns a friendly error when the update throws", async () => {
    signedIn();
    mockSetPro.mockRejectedValue(new Error("db down"));
    expect(await setDemoPlan("pro")).toEqual({
      success: false,
      data: null,
      error: "Couldn't change your plan. Please try again.",
    });
  });
});
