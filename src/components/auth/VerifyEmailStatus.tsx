"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { FormAlert } from "@/components/auth/FormAlert";
import { ResendVerificationForm } from "@/components/auth/ResendVerificationForm";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

// Reasons `/api/auth/verify-email` sends users here.
const ERROR_MESSAGES: Record<string, string> = {
  expired: "This verification link has expired.",
  invalid: "This verification link is invalid or has already been used.",
};

export function VerifyEmailStatus() {
  const code = useSearchParams().get("error");
  const message = code ? (ERROR_MESSAGES[code] ?? ERROR_MESSAGES.invalid) : null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Verify your email</CardTitle>
        <CardDescription>Enter your email and we&apos;ll send you a new verification link.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <FormAlert message={message} />
        <ResendVerificationForm />
      </CardContent>
      <CardFooter className="justify-center text-sm text-muted-foreground">
        Already verified?
        <Link href="/sign-in" className="ml-1 font-medium text-foreground underline-offset-4 hover:underline">
          Sign in
        </Link>
      </CardFooter>
    </Card>
  );
}
