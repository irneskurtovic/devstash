"use client";

import { useActionState, useId, useState, type FormEvent } from "react";
import Link from "next/link";

import { requestPasswordResetEmail, type ForgotPasswordState } from "@/actions/auth";
import { FieldError } from "@/components/auth/FieldError";
import { FormAlert } from "@/components/auth/FormAlert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRateLimitToast } from "@/hooks/use-rate-limit-toast";
import { forgotPasswordSchema } from "@/lib/validations/auth";
import { firstIssueMessage } from "@/lib/validations/errors";

const INITIAL_STATE: ForgotPasswordState = { success: false, data: null, error: null };

export function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState(requestPasswordResetEmail, INITIAL_STATE);
  const [emailError, setEmailError] = useState<string | undefined>();
  const id = useId();
  useRateLimitToast(state);

  // Client-side check before the server action runs; the action validates again.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const result = forgotPasswordSchema.safeParse({ email: new FormData(event.currentTarget).get("email") });
    if (result.success) {
      setEmailError(undefined);
      return;
    }
    event.preventDefault();
    setEmailError(firstIssueMessage(result.error));
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Forgot password</CardTitle>
        <CardDescription>Enter your email and we&apos;ll send you a link to reset your password.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {state.success && (
          <FormAlert
            variant="success"
            message="If an account exists for that email, we've sent a reset link. It expires in 1 hour."
          />
        )}
        <FormAlert message={state.rateLimited ? null : state.error} />

        <form action={formAction} onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor={`${id}-email`}>Email</Label>
            <Input
              id={`${id}-email`}
              name="email"
              type="email"
              autoComplete="email"
              defaultValue={state.data?.email}
              aria-invalid={!!emailError}
              aria-describedby={emailError ? `${id}-email-error` : undefined}
            />
            <FieldError id={`${id}-email-error`} message={emailError} />
          </div>
          <Button type="submit" size="lg" className="w-full" disabled={pending}>
            {pending ? "Sending…" : state.success ? "Send again" : "Send reset link"}
          </Button>
        </form>
      </CardContent>
      <CardFooter className="justify-center text-sm text-muted-foreground">
        Remembered it?
        <Link href="/sign-in" className="ml-1 font-medium text-foreground underline-offset-4 hover:underline">
          Sign in
        </Link>
      </CardFooter>
    </Card>
  );
}
