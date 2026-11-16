"use client";

import { useId, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CheckEmailCard } from "@/components/auth/CheckEmailCard";
import { FieldError } from "@/components/auth/FieldError";
import { FormAlert } from "@/components/auth/FormAlert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { registerSchema, type RegisterInput } from "@/lib/validations/auth";

type Field = keyof RegisterInput;
type FieldErrors = Partial<Record<Field, string>>;

interface RegisterResponse {
  success: boolean;
  data: { email: string; verificationRequired: boolean; verificationEmailSent: boolean } | null;
  error: string | null;
}

const FIELDS: { name: Field; label: string; type: string; autoComplete: string }[] = [
  { name: "name", label: "Name", type: "text", autoComplete: "name" },
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
  { name: "password", label: "Password", type: "password", autoComplete: "new-password" },
  { name: "confirmPassword", label: "Confirm password", type: "password", autoComplete: "new-password" },
];

const EMPTY_VALUES: RegisterInput = { name: "", email: "", password: "", confirmPassword: "" };

export function RegisterForm() {
  const [values, setValues] = useState<RegisterInput>(EMPTY_VALUES);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [registered, setRegistered] = useState<{ email: string; emailSent: boolean } | null>(null);
  const id = useId();
  const router = useRouter();

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const result = registerSchema.safeParse(values);
    if (!result.success) {
      const errors: FieldErrors = {};
      for (const issue of result.error.issues) {
        const field = issue.path[0] as Field;
        errors[field] ??= issue.message;
      }
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});
    setPending(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const body = (await response.json()) as RegisterResponse;
      if (response.status === 429) {
        toast.error(body.error ?? "Too many attempts. Please try again later.");
        setPending(false);
        return;
      }
      if (!response.ok || !body.success || !body.data) {
        setFormError(body.error ?? "Registration failed. Please try again.");
        setPending(false);
        return;
      }
      if (!body.data.verificationRequired) {
        router.push("/sign-in?registered=1");
        return;
      }
      setRegistered({ email: body.data.email, emailSent: body.data.verificationEmailSent });
    } catch {
      setFormError("Something went wrong. Please try again.");
      setPending(false);
    }
  }

  if (registered) {
    return <CheckEmailCard email={registered.email} emailSent={registered.emailSent} />;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Create an account</CardTitle>
        <CardDescription>Start stashing your developer knowledge.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <FormAlert message={formError} />
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {FIELDS.map(({ name, label, type, autoComplete }) => (
            <div key={name} className="space-y-2">
              <Label htmlFor={`${id}-${name}`}>{label}</Label>
              <Input
                id={`${id}-${name}`}
                name={name}
                type={type}
                autoComplete={autoComplete}
                value={values[name]}
                onChange={handleChange}
                aria-invalid={!!fieldErrors[name]}
                aria-describedby={fieldErrors[name] ? `${id}-${name}-error` : undefined}
              />
              <FieldError id={`${id}-${name}-error`} message={fieldErrors[name]} />
            </div>
          ))}
          <Button type="submit" size="lg" className="w-full" disabled={pending}>
            {pending ? "Creating account…" : "Create account"}
          </Button>
        </form>
      </CardContent>
      <CardFooter className="justify-center text-sm text-muted-foreground">
        Already have an account?
        <Link href="/sign-in" className="ml-1 font-medium text-foreground underline-offset-4 hover:underline">
          Sign in
        </Link>
      </CardFooter>
    </Card>
  );
}
