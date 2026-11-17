import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { DashboardSection } from "@/components/dashboard/DashboardSection";
import { ProfileInfo } from "@/components/profile/ProfileInfo";
import { ProfileStatsSection } from "@/components/profile/ProfileStatsSection";
import { Skeleton } from "@/components/ui/skeleton";
import { getProfileStats, getProfileUser } from "@/lib/db/profile";

export const metadata: Metadata = { title: "Profile · DevStash" };

async function ProfileContent() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) redirect("/sign-in?callbackUrl=/profile");

  const [user, stats] = await Promise.all([getProfileUser(userId), getProfileStats(userId)]);
  // A session for a user that no longer exists (e.g. deleted in another tab).
  if (!user) redirect("/sign-in");

  return (
    <>
      <ProfileInfo user={user} />

      <DashboardSection title="Usage">
        <ProfileStatsSection stats={stats} />
      </DashboardSection>
    </>
  );
}

function ProfileSkeleton() {
  return (
    <>
      <Skeleton className="h-36 rounded-xl sm:h-28" />
      <div className="grid grid-cols-2 gap-4">
        <Skeleton className="h-21 rounded-xl" />
        <Skeleton className="h-21 rounded-xl" />
      </div>
      <Skeleton className="h-64 rounded-xl" />
    </>
  );
}

export default function ProfilePage() {
  return (
    <div className="mx-auto max-w-4xl space-y-10">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Profile</h1>
        <p className="mt-1 text-muted-foreground">Your account details and usage</p>
      </header>

      <Suspense fallback={<ProfileSkeleton />}>
        <ProfileContent />
      </Suspense>
    </div>
  );
}
