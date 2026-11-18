import { connection } from "next/server";
import { Suspense } from "react";

import { auth } from "@/auth";
import { HomeButton } from "@/components/home/HomeLink";

function SignedOutActions() {
  return (
    <>
      <HomeButton href="/sign-in" variant="ghost" className="hidden min-[420px]:inline-flex">
        Sign In
      </HomeButton>
      <HomeButton href="/register">Get Started</HomeButton>
    </>
  );
}

async function NavAuthActionsData() {
  // Auth.js uses crypto before reading cookies, so opt into request time first.
  await connection();
  const session = await auth();
  if (!session?.user) return <SignedOutActions />;
  return <HomeButton href="/dashboard">Go to Dashboard</HomeButton>;
}

// Only this part of the homepage reads the session, so the rest stays prerendered.
export function NavAuthActions() {
  return (
    <Suspense fallback={<SignedOutActions />}>
      <NavAuthActionsData />
    </Suspense>
  );
}
