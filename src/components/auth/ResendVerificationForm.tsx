"use client";

import { useActionState, useId } from "react";

import { resendVerificationEmail, type ResendVerificationState } from "@/actions/auth";
import { FormAlert } from "@/components/auth/FormAlert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRateLimitToast } from "@/hooks/use-rate-limit-toast";

interface ResendVerificationFormProps {
  // When set, the email is fixed and only the button is shown.
  email?: string;
}

const INITIAL_STATE: ResendVerificationState = { success: false, data: null, error: null };

export function ResendVerificationForm({ email }: ResendVerificationFormProps) {
  const [state, formAction, pending] = useActionState(resendVerificationEmail, INITIAL_STATE);
  const id = useId();
  useRateLimitToast(state);

  return (
    <form action={formAction} noValidate className="space-y-3">
      {state.success && (
        <FormAlert variant="success" message="If this account still needs verifying, a new link is on its way." />
      )}
      <FormAlert message={state.rateLimited ? null : state.error} />
      {email ? (
        <input type="hidden" name="email" value={email} />
      ) : (
        <div className="space-y-2">
          <Label htmlFor={`${id}-email`}>Email</Label>
          <Input
            id={`${id}-email`}
            name="email"
            type="email"
            autoComplete="email"
            defaultValue={state.data?.email}
            required
          />
        </div>
      )}
      <Button type="submit" variant="outline" className="w-full" disabled={pending}>
        {pending ? "Sending…" : "Resend verification email"}
      </Button>
    </form>
  );
}
