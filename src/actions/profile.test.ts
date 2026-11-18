import { beforeEach, describe, expect, it, vi } from "vitest";

import { auth, signOut } from "@/auth";
import { changePassword, deleteAccount } from "@/lib/account";

import { changePasswordAction, deleteAccountAction } from "./profile";

vi.mock("@/auth", () => ({ auth: vi.fn(), signOut: vi.fn() }));
vi.mock("@/lib/account", () => ({ changePassword: vi.fn(), deleteAccount: vi.fn() }));

// auth() is overloaded (also a middleware wrapper); tests only use the session form.
const mockAuth = auth as unknown as ReturnType<typeof vi.fn<() => Promise<unknown>>>;
const signedIn = () => mockAuth.mockResolvedValue({ user: { id: "user_1" }, expires: "" });

const idle = { success: false, data: null, error: null };

function passwordForm(values: Record<string, string>): FormData {
  const formData = new FormData();
  for (const [key, value] of Object.entries(values)) formData.set(key, value);
  return formData;
}

const validForm = () =>
  passwordForm({ currentPassword: "oldpassword", password: "newpassword", confirmPassword: "newpassword" });

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("changePasswordAction", () => {
  it("rejects signed-out users", async () => {
    mockAuth.mockResolvedValue(null);
    const result = await changePasswordAction(idle, validForm());
    expect(result).toEqual({ success: false, data: null, error: "You're not signed in." });
    expect(changePassword).not.toHaveBeenCalled();
  });

  it("returns the first validation error", async () => {
    signedIn();
    const result = await changePasswordAction(
      idle,
      passwordForm({ currentPassword: "oldpassword", password: "newpassword", confirmPassword: "other" }),
    );
    expect(result.error).toBe("Passwords do not match");
    expect(changePassword).not.toHaveBeenCalled();
  });

  it("changes the password for the session user", async () => {
    signedIn();
    vi.mocked(changePassword).mockResolvedValue("changed");
    const result = await changePasswordAction(idle, validForm());
    expect(changePassword).toHaveBeenCalledWith("user_1", "oldpassword", "newpassword");
    expect(result).toEqual({ success: true, data: null, error: null });
  });

  it("maps an incorrect current password", async () => {
    signedIn();
    vi.mocked(changePassword).mockResolvedValue("incorrect");
    const result = await changePasswordAction(idle, validForm());
    expect(result.error).toBe("Current password is incorrect");
  });

  it("refuses the demo account", async () => {
    signedIn();
    vi.mocked(changePassword).mockResolvedValue("demo-account");
    const result = await changePasswordAction(idle, validForm());
    expect(result.error).toBe("The demo account's password can't be changed here.");
  });

  it("returns a generic error when the update throws", async () => {
    signedIn();
    vi.mocked(changePassword).mockRejectedValue(new Error("db down"));
    const result = await changePasswordAction(idle, validForm());
    expect(result).toEqual({ success: false, data: null, error: "Something went wrong. Please try again." });
  });
});

describe("deleteAccountAction", () => {
  it("rejects signed-out users", async () => {
    mockAuth.mockResolvedValue(null);
    const result = await deleteAccountAction();
    expect(result.error).toBe("You're not signed in.");
    expect(deleteAccount).not.toHaveBeenCalled();
  });

  it("deletes the session user and signs out", async () => {
    signedIn();
    vi.mocked(deleteAccount).mockResolvedValue("deleted");
    const result = await deleteAccountAction();
    expect(deleteAccount).toHaveBeenCalledWith("user_1");
    expect(signOut).toHaveBeenCalledWith({ redirectTo: "/sign-in?deleted=1" });
    expect(result.success).toBe(true);
  });

  it("refuses to delete the demo account and does not sign out", async () => {
    signedIn();
    vi.mocked(deleteAccount).mockResolvedValue("demo-account");
    const result = await deleteAccountAction();
    expect(result).toEqual({ success: false, data: null, error: "The demo account can't be deleted." });
    expect(signOut).not.toHaveBeenCalled();
  });

  it("does not sign out when deletion fails", async () => {
    signedIn();
    vi.mocked(deleteAccount).mockRejectedValue(new Error("db down"));
    const result = await deleteAccountAction();
    expect(result.error).toBe("Couldn't delete your account. Please try again.");
    expect(signOut).not.toHaveBeenCalled();
  });
});
