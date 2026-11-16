"use client";

import { useActionState, useId, useState, type FormEvent } from "react";

import { resetPasswordWithToken, type ResetPasswordState } from "@/actions/auth";
import { FieldError } from "@/components/auth/FieldError";
import { FormAlert } from "@/components/auth/FormAlert";
import { ResetLinkError } from "@/components/auth/ResetLinkError";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRateLimitToast } from "@/hooks/use-rate-limit-toast";
import { resetPasswordSchema } from "@/lib/validations/auth";

type Field = "password" | "confirmPassword";
type FieldErrors = Partial<Record<Field, string>>;

interface ResetPasswordFormProps {
  token: string;
}

const FIELDS: { name: Field; label: string }[] = [
  { name: "password", label: "New password" },
  { name: "confirmPassword", label: "Confirm new password" },
];

const INITIAL_STATE: ResetPasswordState = { success: false, data: null, error: null };

export function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const [state, formAction, pending] = useActionState(resetPasswordWithToken, INITIAL_STATE);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const id = useId();
  useRateLimitToast(state);

  // Client-side check before the server action runs; the action validates again.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const formData = new FormData(event.currentTarget);
    const result = resetPasswordSchema.safeParse({
      token,
      password: formData.get("password"),
      confirmPassword: formData.get("confirmPassword"),
    });
    if (result.success) {
      setFieldErrors({});
      return;
    }
    event.preventDefault();
    const errors: FieldErrors = {};
    for (const issue of result.error.issues) {
      const field = issue.path[0];
      if ((field === "password" || field === "confirmPassword") && !errors[field]) {
        errors[field] = issue.message;
      }
    }
    setFieldErrors(errors);
  }

  // The link was used or expired after the page loaded.
  if (state.data?.tokenStatus) {
    return <ResetLinkError reason={state.data.tokenStatus} />;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Reset password</CardTitle>
        <CardDescription>Choose a new password for your DevStash account.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <FormAlert message={state.rateLimited ? null : state.error} />
        <form action={formAction} onSubmit={handleSubmit} noValidate className="space-y-4">
          <input type="hidden" name="token" value={token} />
          {FIELDS.map(({ name, label }) => (
            <div key={name} className="space-y-2">
              <Label htmlFor={`${id}-${name}`}>{label}</Label>
              <Input
                id={`${id}-${name}`}
                name={name}
                type="password"
                autoComplete="new-password"
                aria-invalid={!!fieldErrors[name]}
                aria-describedby={fieldErrors[name] ? `${id}-${name}-error` : undefined}
              />
              <FieldError id={`${id}-${name}-error`} message={fieldErrors[name]} />
            </div>
          ))}
          <Button type="submit" size="lg" className="w-full" disabled={pending}>
            {pending ? "Updating…" : "Update password"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
