import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { DashboardSection } from "@/components/dashboard/DashboardSection";
import { ChangePasswordForm } from "@/components/profile/ChangePasswordForm";
import { DeleteAccountDialog } from "@/components/profile/DeleteAccountDialog";
import { EditorPreferencesForm } from "@/components/settings/EditorPreferencesForm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getEditorPreferences } from "@/lib/db/editor-preferences";
import { getProfileUser } from "@/lib/db/profile";

export const metadata: Metadata = { title: "Settings · DevStash" };

async function SettingsContent() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) redirect("/sign-in?callbackUrl=/settings");

  const [user, editorPreferences] = await Promise.all([getProfileUser(userId), getEditorPreferences(userId)]);
  // A session for a user that no longer exists (e.g. deleted in another tab).
  if (!user) redirect("/sign-in");

  return (
    <div className="space-y-10">
      <DashboardSection title="Editor">
        <Card>
          <CardHeader>
            <CardTitle>Code editor</CardTitle>
            <CardDescription>Applies to snippets and commands. Changes save automatically.</CardDescription>
          </CardHeader>
          <CardContent>
            <EditorPreferencesForm initialPreferences={editorPreferences} />
          </CardContent>
        </Card>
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
    </div>
  );
}

function SettingsSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-6 w-24" />
      <Skeleton className="h-72 rounded-xl" />
      <Skeleton className="h-6 w-24" />
      <Skeleton className="h-36 rounded-xl" />
      <Skeleton className="h-36 rounded-xl" />
    </div>
  );
}

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-10">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="mt-1 text-muted-foreground">Manage your editor and account</p>
      </header>

      <Suspense fallback={<SettingsSkeleton />}>
        <SettingsContent />
      </Suspense>
    </div>
  );
}
