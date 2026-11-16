import { FolderOpen, Layers } from "lucide-react";

import { StatCard } from "@/components/dashboard/StatsCards";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { itemTypeLabel } from "@/lib/constants/item-types";
import { getItemTypeStyle } from "@/lib/item-type-styles";
import { cn } from "@/lib/utils";
import type { ProfileStats, ProfileTypeCount } from "@/types/profile";

interface ProfileStatsSectionProps {
  stats: ProfileStats;
}

function TypeCount({ type }: { type: ProfileTypeCount }) {
  const { icon: Icon, textClass, bgClass } = getItemTypeStyle(type.icon);

  return (
    <li className="flex items-center gap-3 rounded-lg border p-3">
      <div className={cn("flex size-8 shrink-0 items-center justify-center rounded-md", bgClass)}>
        <Icon className={cn("size-4", textClass)} aria-hidden />
      </div>
      <span className="flex-1 truncate text-sm">{itemTypeLabel(type.name)}</span>
      <span className="text-sm font-semibold tabular-nums">{type.itemCount}</span>
    </li>
  );
}

export function ProfileStatsSection({ stats }: ProfileStatsSectionProps) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <StatCard label="Items" value={stats.items} icon={<Layers />} />
        <StatCard label="Collections" value={stats.collections} icon={<FolderOpen />} />
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Items by type</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {stats.types.map((type) => (
              <TypeCount key={type.id} type={type} />
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
