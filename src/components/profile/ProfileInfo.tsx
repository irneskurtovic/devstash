import { CalendarDays, Mail } from "lucide-react";

import { UserAvatar } from "@/components/shared/UserAvatar";
import { Card, CardContent } from "@/components/ui/card";
import { formatJoinedDate } from "@/lib/user";
import type { ProfileUser } from "@/types/profile";

interface ProfileInfoProps {
  user: ProfileUser;
}

export function ProfileInfo({ user }: ProfileInfoProps) {
  return (
    <Card>
      <CardContent className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
        <UserAvatar name={user.name} email={user.email} image={user.image} className="size-20 text-2xl" />
        <div className="min-w-0 space-y-1.5">
          <h2 className="truncate text-xl font-semibold">{user.name ?? user.email}</h2>
          <p className="flex items-center justify-center gap-2 text-sm text-muted-foreground sm:justify-start">
            <Mail className="size-4 shrink-0" />
            <span className="truncate">{user.email}</span>
          </p>
          <p className="flex items-center justify-center gap-2 text-sm text-muted-foreground sm:justify-start">
            <CalendarDays className="size-4 shrink-0" />
            Member since {formatJoinedDate(user.createdAt)}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
