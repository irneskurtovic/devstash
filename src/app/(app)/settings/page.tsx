import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Wallet } from "lucide-react";

import { auth } from "@/auth";
import { DashboardSection } from "@/components/dashboard/DashboardSection";
import { ChangePasswordForm } from "@/components/profile/ChangePasswordForm";
import { DeleteAccountDialog } from "@/components/profile/DeleteAccountDialog";
import { BillingSettings } from "@/components/settings/BillingSettings";
import { EditorPreferencesForm } from "@/components/settings/EditorPreferencesForm";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { getEditorPreferences } from "@/lib/db/editor-preferences";
import { getUsageOwnerId } from "@/lib/db/items";
import { isProUser } from "@/lib/db/plan";
import { getProfileUser } from "@/lib/db/profile";
import { getUserUsage } from "@/lib/usage";

// Title and description on the left, the button on the right; the button wraps below when there isn't
// room. An open form (change password) takes the full width below the text instead.
const ACTION_CARD_CLASS =
  "flex-row flex-wrap items-center justify-between has-[form]:flex-col has-[form]:flex-nowrap has-[form]:items-stretch";
const ACTION_CARD_HEADER_CLASS = "min-w-60 grow";

// Usage counts the records' owner, the same user the item and collection limits count.
async function getBilling(userId: string) {
  const isPro = await isProUser(userId);
  const usage = await getUserUsage(await getUsageOwnerId(userId), isPro);
  return { isPro, ...usage };
}

export const metadata: Metadata = { title: "Settings · DevStash" };

async function SettingsContent() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) redirect("/sign-in?callbackUrl=/settings");

  const [user, editorPreferences, billing] = await Promise.all([
    getProfileUser(userId),
    getEditorPreferences(userId),
    getBilling(userId),
  ]);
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
      <DashboardSection title="Billing" icon={<Wallet className="size-4 text-muted-foreground" />}>
        <Card>
          <CardHeader>
            <CardTitle>Plan</CardTitle>
            <CardDescription>Your plan and how much of it you&apos;re using.</CardDescription>
          </CardHeader>
          <CardContent>
            <BillingSettings
              isPro={billing.isPro}
              itemCount={billing.itemCount}
              collectionCount={billing.collectionCount}
            />
          </CardContent>
        </Card>
      </DashboardSection>
      <DashboardSection title="Account">
        <div className="space-y-4">
          {user.hasPassword && (
            <Card className={ACTION_CARD_CLASS}>
              <CardHeader className={ACTION_CARD_HEADER_CLASS}>
                <CardTitle>Password</CardTitle>
                <CardDescription>Change the password you use to sign in with your email.</CardDescription>
              </CardHeader>
              <CardContent>
                <ChangePasswordForm />
              </CardContent>
            </Card>
          )}
          <Card className={`${ACTION_CARD_CLASS} ring-destructive/30`}>
            <CardHeader className={ACTION_CARD_HEADER_CLASS}>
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
      <Skeleton className="h-48 rounded-xl" />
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
        <p className="mt-1 text-muted-foreground">Manage your editor, plan and account</p>
      </header>

      <Suspense fallback={<SettingsSkeleton />}>
        <SettingsContent />
      </Suspense>
    </div>
  );
}
