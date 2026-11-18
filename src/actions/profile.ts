"use server";

import { auth, signOut } from "@/auth";
import { changePassword, deleteAccount, type ChangePasswordResult } from "@/lib/account";
import { changePasswordSchema } from "@/lib/validations/auth";
import { firstIssueMessage } from "@/lib/validations/errors";

export interface ChangePasswordState {
  success: boolean;
  data: null;
  error: string | null;
}

export interface DeleteAccountState {
  success: boolean;
  data: null;
  error: string | null;
}

const CHANGE_PASSWORD_ERRORS: Record<Exclude<ChangePasswordResult, "changed">, string> = {
  incorrect: "Current password is incorrect",
  "no-password": "Your account signs in with GitHub and has no password to change.",
  "demo-account": "The demo account's password can't be changed here.",
};

export async function changePasswordAction(
  _prevState: ChangePasswordState,
  formData: FormData,
): Promise<ChangePasswordState> {
  const session = await auth();
  if (!session?.user?.id) return { success: false, data: null, error: "You're not signed in." };

  const parsed = changePasswordSchema.safeParse({
    currentPassword: formData.get("currentPassword"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) {
    return { success: false, data: null, error: firstIssueMessage(parsed.error) };
  }

  try {
    const result = await changePassword(session.user.id, parsed.data.currentPassword, parsed.data.password);
    if (result !== "changed") return { success: false, data: null, error: CHANGE_PASSWORD_ERRORS[result] };
  } catch (error) {
    console.error("Changing password failed", error);
    return { success: false, data: null, error: "Something went wrong. Please try again." };
  }

  return { success: true, data: null, error: null };
}

export async function deleteAccountAction(): Promise<DeleteAccountState> {
  const session = await auth();
  if (!session?.user?.id) return { success: false, data: null, error: "You're not signed in." };

  try {
    const result = await deleteAccount(session.user.id);
    if (result === "demo-account") {
      return { success: false, data: null, error: "The demo account can't be deleted." };
    }
  } catch (error) {
    console.error("Deleting account failed", error);
    return { success: false, data: null, error: "Couldn't delete your account. Please try again." };
  }

  // Outside the try: signOut() redirects by throwing.
  await signOut({ redirectTo: "/sign-in?deleted=1" });
  return { success: true, data: null, error: null };
}
