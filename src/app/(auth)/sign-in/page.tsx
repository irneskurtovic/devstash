import { Suspense } from "react";
import type { Metadata } from "next";

import { SignInForm } from "@/components/auth/SignInForm";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Sign in · DevStash" };

export default function SignInPage() {
  return (
    // The form reads `callbackUrl` / `error` from the URL, which needs a Suspense boundary.
    <Suspense fallback={<Skeleton className="h-112 rounded-xl" />}>
      <SignInForm />
    </Suspense>
  );
}
