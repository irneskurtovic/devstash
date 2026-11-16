import Link from "next/link";
import { MailCheck } from "lucide-react";

import { FormAlert } from "@/components/auth/FormAlert";
import { ResendVerificationForm } from "@/components/auth/ResendVerificationForm";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

interface CheckEmailCardProps {
  email: string;
  emailSent: boolean;
}

// Shown after registering, in place of the register form.
export function CheckEmailCard({ email, emailSent }: CheckEmailCardProps) {
  return (
    <Card>
      <CardHeader>
        <MailCheck className="mb-2 size-8 text-indigo-400" />
        <CardTitle className="text-xl">Check your email</CardTitle>
        <CardDescription>
          We sent a verification link to <span className="font-medium text-foreground">{email}</span>. Click it to
          activate your account. The link expires in 24 hours.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {!emailSent && (
          <FormAlert message="Your account was created, but we couldn't send the email. Try resending it." />
        )}
        <p className="text-sm text-muted-foreground">Didn&apos;t get it? Check your spam folder or resend it.</p>
        <ResendVerificationForm email={email} />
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
