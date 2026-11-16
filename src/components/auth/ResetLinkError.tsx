import Link from "next/link";

import { FormAlert } from "@/components/auth/FormAlert";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface ResetLinkErrorProps {
  reason: "invalid" | "expired";
}

const MESSAGES: Record<ResetLinkErrorProps["reason"], string> = {
  expired: "This reset link has expired.",
  invalid: "This reset link is invalid or has already been used.",
};

export function ResetLinkError({ reason }: ResetLinkErrorProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Reset password</CardTitle>
        <CardDescription>Request a new link to choose a new password.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <FormAlert message={MESSAGES[reason]} />
        <Link href="/forgot-password" className={buttonVariants({ size: "lg", className: "w-full" })}>
          Request a new link
        </Link>
      </CardContent>
    </Card>
  );
}
