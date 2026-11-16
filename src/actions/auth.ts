"use server";

import { AuthError } from "next-auth";

import { signIn, signOut } from "@/auth";
import { safeCallbackUrl } from "@/lib/auth-redirect";
import { signInSchema } from "@/lib/validations/auth";

export interface SignInState {
  success: boolean;
  data: { email: string } | null;
  error: string | null;
}

export async function signInWithCredentials(
  _prevState: SignInState,
  formData: FormData,
): Promise<SignInState> {
  const rawEmail = formData.get("email");
  const email = typeof rawEmail === "string" ? rawEmail : "";
  const parsed = signInSchema.safeParse({ email, password: formData.get("password") });
  if (!parsed.success) {
    return { success: false, data: { email }, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  try {
    // Throws a redirect on success, so nothing after this runs.
    await signIn("credentials", {
      ...parsed.data,
      redirectTo: safeCallbackUrl(formData.get("callbackUrl")),
    });
  } catch (error) {
    if (error instanceof AuthError) {
      const message =
        error.type === "CredentialsSignin"
          ? "Invalid email or password"
          : "Something went wrong. Please try again.";
      return { success: false, data: { email }, error: message };
    }
    throw error;
  }

  return { success: true, data: { email }, error: null };
}

export async function signInWithGitHub(formData: FormData) {
  await signIn("github", { redirectTo: safeCallbackUrl(formData.get("callbackUrl")) });
}

export async function signOutUser() {
  await signOut({ redirectTo: "/sign-in" });
}
