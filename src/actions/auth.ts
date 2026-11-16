"use server";

import { AuthError, CredentialsSignin } from "next-auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { signIn, signOut } from "@/auth";
import { EMAIL_NOT_VERIFIED, RATE_LIMITED } from "@/lib/auth-errors";
import { safeCallbackUrl } from "@/lib/auth-redirect";
import { requestPasswordReset, resetPassword, type ResetPasswordResult } from "@/lib/password-reset";
import { prisma } from "@/lib/prisma";
import {
  getClientIp,
  peekRateLimit,
  rateLimit,
  rateLimitKey,
  rateLimitMessage,
  type RateLimitName,
} from "@/lib/rate-limit";
import {
  forgotPasswordSchema,
  resendVerificationSchema,
  resetPasswordSchema,
  signInSchema,
} from "@/lib/validations/auth";
import { EMAIL_VERIFICATION_ENABLED, sendVerification, sentRecently } from "@/lib/verification";

export interface SignInState {
  success: boolean;
  // Set when the error is a rate limit; the form shows it as a toast.
  rateLimited?: boolean;
  data: { email: string; unverified?: boolean } | null;
  error: string | null;
}

export interface ResendVerificationState {
  success: boolean;
  // Set when the error is a rate limit; the form shows it as a toast.
  rateLimited?: boolean;
  data: { email: string } | null;
  error: string | null;
}

export interface ForgotPasswordState {
  success: boolean;
  // Set when the error is a rate limit; the form shows it as a toast.
  rateLimited?: boolean;
  data: { email: string } | null;
  error: string | null;
}

export interface ResetPasswordState {
  success: boolean;
  // Set when the error is a rate limit; the form shows it as a toast.
  rateLimited?: boolean;
  data: { tokenStatus: Exclude<ResetPasswordResult, "reset"> } | null;
  error: string | null;
}

/** Counts one attempt; returns the user-facing message when the limit is exceeded. */
async function checkRateLimit(name: RateLimitName, email?: string): Promise<string | null> {
  const key = rateLimitKey(getClientIp(await headers()), email);
  const { success, reset } = await rateLimit(name, key);
  return success ? null : rateLimitMessage(reset);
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
    if (error instanceof CredentialsSignin && error.code === RATE_LIMITED) {
      // The limit is enforced in `authorize`; read the reset time without counting another attempt.
      const { reset } = await peekRateLimit("login", rateLimitKey(getClientIp(await headers()), email));
      return { success: false, rateLimited: true, data: { email }, error: rateLimitMessage(reset) };
    }
    if (error instanceof CredentialsSignin && error.code === EMAIL_NOT_VERIFIED) {
      return {
        success: false,
        data: { email, unverified: true },
        error: "Please verify your email before signing in. Check your inbox for the link.",
      };
    }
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

// Always reports success for valid input, so it doesn't reveal which emails are registered.
export async function resendVerificationEmail(
  _prevState: ResendVerificationState,
  formData: FormData,
): Promise<ResendVerificationState> {
  const rawEmail = formData.get("email");
  const email = typeof rawEmail === "string" ? rawEmail : "";
  const parsed = resendVerificationSchema.safeParse({ email });
  if (!parsed.success) {
    return { success: false, data: { email }, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  if (!EMAIL_VERIFICATION_ENABLED) {
    return { success: true, data: { email: parsed.data.email }, error: null };
  }

  const limited = await checkRateLimit("resendVerification", parsed.data.email);
  if (limited) return { success: false, rateLimited: true, data: { email }, error: limited };

  try {
    const user = await prisma.user.findUnique({
      where: { email: parsed.data.email },
      select: { name: true, password: true, emailVerified: true },
    });
    // Only credentials accounts that still need verifying get an email; the cooldown limits spam.
    if (user?.password && !user.emailVerified && !(await sentRecently(parsed.data.email))) {
      await sendVerification(parsed.data.email, user.name);
    }
  } catch (error) {
    console.error("Resending verification email failed", error);
    return { success: false, data: { email }, error: "Couldn't send the email. Please try again." };
  }

  return { success: true, data: { email: parsed.data.email }, error: null };
}

// Always reports success for valid input, so it doesn't reveal which emails are registered.
export async function requestPasswordResetEmail(
  _prevState: ForgotPasswordState,
  formData: FormData,
): Promise<ForgotPasswordState> {
  const rawEmail = formData.get("email");
  const email = typeof rawEmail === "string" ? rawEmail : "";
  const parsed = forgotPasswordSchema.safeParse({ email });
  if (!parsed.success) {
    return { success: false, data: { email }, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const limited = await checkRateLimit("forgotPassword");
  if (limited) return { success: false, rateLimited: true, data: { email }, error: limited };

  try {
    await requestPasswordReset(parsed.data.email);
  } catch (error) {
    console.error("Sending password reset email failed", error);
    return { success: false, data: { email }, error: "Couldn't send the email. Please try again." };
  }

  return { success: true, data: { email: parsed.data.email }, error: null };
}

export async function resetPasswordWithToken(
  _prevState: ResetPasswordState,
  formData: FormData,
): Promise<ResetPasswordState> {
  const parsed = resetPasswordSchema.safeParse({
    token: formData.get("token"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) {
    return { success: false, data: null, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const limited = await checkRateLimit("resetPassword");
  if (limited) return { success: false, rateLimited: true, data: null, error: limited };

  let result: ResetPasswordResult;
  try {
    result = await resetPassword(parsed.data.token, parsed.data.password);
  } catch (error) {
    console.error("Password reset failed", error);
    return { success: false, data: null, error: "Something went wrong. Please try again." };
  }

  if (result !== "reset") {
    return { success: false, data: { tokenStatus: result }, error: null };
  }
  // Outside the try: redirect() works by throwing.
  redirect("/sign-in?reset=1");
}

export async function signInWithGitHub(formData: FormData) {
  await signIn("github", { redirectTo: safeCallbackUrl(formData.get("callbackUrl")) });
}

export async function signOutUser() {
  await signOut({ redirectTo: "/sign-in" });
}
