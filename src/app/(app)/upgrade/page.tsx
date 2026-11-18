import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { ProActiveNotice } from "@/components/upgrade/ProActiveNotice";
import { UpgradePlans } from "@/components/upgrade/UpgradePlans";
import { Skeleton } from "@/components/ui/skeleton";
import { isProUser } from "@/lib/db/plan";

export const metadata: Metadata = { title: "Upgrade · DevStash" };

// The plan comes from the database, not the session, so a just-changed plan shows correctly.
async function UpgradeContent() {
  await connection();
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) redirect("/sign-in?callbackUrl=/upgrade");

  if (await isProUser(userId)) return <ProActiveNotice />;

  return (
    <div className="space-y-10">
      <header className="text-center">
        <h1 className="text-3xl font-bold tracking-tight">Upgrade to Pro</h1>
        <p className="mt-1 text-muted-foreground">Unlimited items and collections, file uploads and AI features</p>
      </header>
      <UpgradePlans />
    </div>
  );
}

function UpgradeSkeleton() {
  return (
    <div className="space-y-10">
      <div className="flex flex-col items-center gap-2">
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-5 w-96 max-w-full" />
      </div>
      <Skeleton className="mx-auto h-11 w-56 rounded-full" />
      <div className="mx-auto grid max-w-[784px] gap-6 md:grid-cols-2">
        <Skeleton className="h-112 rounded-[14px]" />
        <Skeleton className="h-112 rounded-[14px]" />
      </div>
    </div>
  );
}

export default function UpgradePage() {
  return (
    <div className="mx-auto max-w-5xl">
      <Suspense fallback={<UpgradeSkeleton />}>
        <UpgradeContent />
      </Suspense>
    </div>
  );
}
