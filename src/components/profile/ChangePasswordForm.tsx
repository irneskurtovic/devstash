"use client";

import { useActionState, useId, useState, type FormEvent } from "react";

import { changePasswordAction, type ChangePasswordState } from "@/actions/profile";
import { FieldError } from "@/components/auth/FieldError";
import { FormAlert } from "@/components/auth/FormAlert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { changePasswordSchema } from "@/lib/validations/auth";

type Field = "currentPassword" | "password" | "confirmPassword";
type FieldErrors = Partial<Record<Field, string>>;

const FIELDS: { name: Field; label: string; autoComplete: string }[] = [
  { name: "currentPassword", label: "Current password", autoComplete: "current-password" },
  { name: "password", label: "New password", autoComplete: "new-password" },
  { name: "confirmPassword", label: "Confirm new password", autoComplete: "new-password" },
];

const INITIAL_STATE: ChangePasswordState = { success: false, data: null, error: null };

function isField(value: PropertyKey | undefined): value is Field {
  return FIELDS.some(({ name }) => name === value);
}

export function ChangePasswordForm() {
  const [open, setOpen] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const id = useId();

  const [state, formAction, pending] = useActionState(
    async (prevState: ChangePasswordState, formData: FormData) => {
      const result = await changePasswordAction(prevState, formData);
      if (result.success) setOpen(false);
      return result;
    },
    INITIAL_STATE,
  );

  // Client-side check before the server action runs; the action validates again.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const formData = new FormData(event.currentTarget);
    const result = changePasswordSchema.safeParse(Object.fromEntries(FIELDS.map(({ name }) => [name, formData.get(name)])));
    if (result.success) {
      setFieldErrors({});
      return;
    }
    event.preventDefault();
    const errors: FieldErrors = {};
    for (const issue of result.error.issues) {
      const field = issue.path[0];
      if (isField(field) && !errors[field]) errors[field] = issue.message;
    }
    setFieldErrors(errors);
  }

  function close() {
    setOpen(false);
    setFieldErrors({});
  }

  if (!open) {
    return (
      <div className="space-y-3">
        <FormAlert variant="success" message={state.success ? "Password updated." : null} />
        <Button variant="outline" onClick={() => setOpen(true)}>
          Change password
        </Button>
      </div>
    );
  }

  return (
    <form action={formAction} onSubmit={handleSubmit} noValidate className="max-w-sm space-y-4">
      <FormAlert message={state.error} />
      {FIELDS.map(({ name, label, autoComplete }) => (
        <div key={name} className="space-y-2">
          <Label htmlFor={`${id}-${name}`}>{label}</Label>
          <Input
            id={`${id}-${name}`}
            name={name}
            type="password"
            autoComplete={autoComplete}
            aria-invalid={!!fieldErrors[name]}
            aria-describedby={fieldErrors[name] ? `${id}-${name}-error` : undefined}
          />
          <FieldError id={`${id}-${name}-error`} message={fieldErrors[name]} />
        </div>
      ))}
      <div className="flex gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Updating…" : "Update password"}
        </Button>
        <Button type="button" variant="ghost" onClick={close} disabled={pending}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
