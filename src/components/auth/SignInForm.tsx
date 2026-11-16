"use client";

import { useActionState, useId, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { signInWithCredentials, type SignInState } from "@/actions/auth";
import { FieldError } from "@/components/auth/FieldError";
import { FormAlert } from "@/components/auth/FormAlert";
import { GitHubSignInButton } from "@/components/auth/GitHubSignInButton";
import { ResendVerificationForm } from "@/components/auth/ResendVerificationForm";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useRateLimitToast } from "@/hooks/use-rate-limit-toast";
import { signInSchema } from "@/lib/validations/auth";

type FieldErrors = Partial<Record<"email" | "password", string>>;

const INITIAL_STATE: SignInState = { success: false, data: null, error: null };

// Errors Auth.js passes back via `?error=` (e.g. from the GitHub OAuth flow).
const AUTH_ERROR_MESSAGES: Record<string, string> = {
  CredentialsSignin: "Invalid email or password",
  OAuthAccountNotLinked: "This email is already registered with a different sign-in method.",
  AccessDenied: "Access denied.",
};

function authErrorMessage(code: string | null): string | null {
  if (!code) return null;
  return AUTH_ERROR_MESSAGES[code] ?? "Sign in failed. Please try again.";
}

export function SignInForm() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? "/dashboard";
  const successMessage = searchParams.has("verified")
    ? "Email verified. You can sign in now."
    : searchParams.has("reset")
      ? "Password updated. Sign in with your new password."
      : searchParams.has("registered")
        ? "Account created. You can sign in now."
        : searchParams.has("deleted")
          ? "Your account has been deleted."
          : null;

  const [state, formAction, pending] = useActionState(signInWithCredentials, INITIAL_STATE);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const id = useId();
  useRateLimitToast(state);

  // Client-side check before the server action runs; the action validates again.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const formData = new FormData(event.currentTarget);
    const result = signInSchema.safeParse({
      email: formData.get("email"),
      password: formData.get("password"),
    });
    if (result.success) {
      setFieldErrors({});
      return;
    }
    event.preventDefault();
    const errors: FieldErrors = {};
    for (const issue of result.error.issues) {
      const field = issue.path[0];
      if ((field === "email" || field === "password") && !errors[field]) {
        errors[field] = issue.message;
      }
    }
    setFieldErrors(errors);
  }

  const formError = (state.rateLimited ? null : state.error) ?? authErrorMessage(searchParams.get("error"));

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Sign in</CardTitle>
        <CardDescription>Welcome back to DevStash.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {successMessage && !formError && <FormAlert variant="success" message={successMessage} />}
        <FormAlert message={formError} />
        {state.data?.unverified && <ResendVerificationForm email={state.data.email} />}

        <form action={formAction} onSubmit={handleSubmit} noValidate className="space-y-4">
          <input type="hidden" name="callbackUrl" value={callbackUrl} />
          <div className="space-y-2">
            <Label htmlFor={`${id}-email`}>Email</Label>
            <Input
              id={`${id}-email`}
              name="email"
              type="email"
              autoComplete="email"
              defaultValue={state.data?.email}
              aria-invalid={!!fieldErrors.email}
              aria-describedby={fieldErrors.email ? `${id}-email-error` : undefined}
            />
            <FieldError id={`${id}-email-error`} message={fieldErrors.email} />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor={`${id}-password`}>Password</Label>
              <Link
                href="/forgot-password"
                className="text-xs text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <Input
              id={`${id}-password`}
              name="password"
              type="password"
              autoComplete="current-password"
              aria-invalid={!!fieldErrors.password}
              aria-describedby={fieldErrors.password ? `${id}-password-error` : undefined}
            />
            <FieldError id={`${id}-password-error`} message={fieldErrors.password} />
          </div>
          <Button type="submit" size="lg" className="w-full" disabled={pending}>
            {pending ? "Signing in…" : "Sign in"}
          </Button>
        </form>

        <div className="flex items-center gap-3">
          <Separator className="flex-1" />
          <span className="text-xs text-muted-foreground">or</span>
          <Separator className="flex-1" />
        </div>

        <GitHubSignInButton callbackUrl={callbackUrl} />
      </CardContent>
      <CardFooter className="justify-center text-sm text-muted-foreground">
        Don&apos;t have an account?
        <Link href="/register" className="ml-1 font-medium text-foreground underline-offset-4 hover:underline">
          Register
        </Link>
      </CardFooter>
    </Card>
  );
}
