import { Suspense } from "react";

import { auth } from "@/auth";
import { SidebarUser } from "@/components/dashboard/SidebarUser";
import { Skeleton } from "@/components/ui/skeleton";

async function SidebarUserData() {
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
