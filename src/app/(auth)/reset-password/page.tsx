import { Suspense } from "react";
import type { Metadata } from "next";

import { ResetLinkError } from "@/components/auth/ResetLinkError";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { Skeleton } from "@/components/ui/skeleton";
import { getResetTokenStatus } from "@/lib/password-reset";

export const metadata: Metadata = { title: "Reset password · DevStash" };

interface ResetPasswordPageProps {
  searchParams: Promise<{ token?: string | string[] }>;
}

async function ResetPasswordContent({ searchParams }: ResetPasswordPageProps) {
  const { token } = await searchParams;
  if (typeof token !== "string" || !token) {
    return <ResetLinkError reason="invalid" />;
  }

  // Checked up front so a dead link shows an error before the user types a new password.
  const status = await getResetTokenStatus(token);
  if (status !== "valid") {
    return <ResetLinkError reason={status} />;
  }
  return <ResetPasswordForm token={token} />;
}

export default function ResetPasswordPage({ searchParams }: ResetPasswordPageProps) {
  return (
    // Reads `?token=` and the database at request time, which needs a Suspense boundary.
    <Suspense fallback={<Skeleton className="h-80 rounded-xl" />}>
      <ResetPasswordContent searchParams={searchParams} />
    </Suspense>
  );
}
