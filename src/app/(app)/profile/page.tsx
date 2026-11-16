import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { DashboardSection } from "@/components/dashboard/DashboardSection";
import { ChangePasswordForm } from "@/components/profile/ChangePasswordForm";
import { DeleteAccountDialog } from "@/components/profile/DeleteAccountDialog";
import { ProfileInfo } from "@/components/profile/ProfileInfo";
import { ProfileStatsSection } from "@/components/profile/ProfileStatsSection";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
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

      <DashboardSection title="Account">
        <div className="space-y-4">
          {user.hasPassword && (
            <Card>
              <CardHeader>
                <CardTitle>Password</CardTitle>
                <CardDescription>Change the password you use to sign in with your email.</CardDescription>
              </CardHeader>
              <CardContent>
                <ChangePasswordForm />
              </CardContent>
            </Card>
          )}
          <Card className="ring-destructive/30">
            <CardHeader>
              <CardTitle className="text-destructive">Delete account</CardTitle>
              <CardDescription>Permanently remove your account and everything in it.</CardDescription>
            </CardHeader>
            <CardContent>
              <DeleteAccountDialog />
            </CardContent>
          </Card>
        </div>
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
