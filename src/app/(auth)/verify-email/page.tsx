import { Suspense } from "react";
import type { Metadata } from "next";

import { VerifyEmailStatus } from "@/components/auth/VerifyEmailStatus";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Verify email · DevStash" };

export default function VerifyEmailPage() {
  return (
    // Reads `?error=` from the URL, which needs a Suspense boundary.
    <Suspense fallback={<Skeleton className="h-80 rounded-xl" />}>
      <VerifyEmailStatus />
    </Suspense>
  );
}
