import { Suspense } from "react";
import { connection } from "next/server";

import { auth } from "@/auth";
import { SidebarUser } from "@/components/dashboard/SidebarUser";
import { Skeleton } from "@/components/ui/skeleton";

async function SidebarUserData() {
  // Auth.js uses crypto before reading cookies, which breaks prerendering of routes with static params.
  await connection();
  const session = await auth();
  if (!session?.user) return null;

  const { name, email, image } = session.user;
  return <SidebarUser user={{ name: name ?? null, email: email ?? null, image: image ?? null }} />;
}

export function SidebarUserSection() {
  return (
    <Suspense fallback={<Skeleton className="h-12 rounded-md" />}>
      <SidebarUserData />
    </Suspense>
  );
}
