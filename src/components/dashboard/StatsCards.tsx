import type { ReactNode } from "react";
import { FolderOpen, Layers, Star } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import type { DashboardStatsData } from "@/types/dashboard";

interface StatCardProps {
  label: string;
  value: number;
  // A rendered element rather than a component, so it stays serializable across a client boundary.
  icon: ReactNode;
}

export function StatCard({ label, value, icon }: StatCardProps) {
  return (
    <Card size="sm">
      <CardContent className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p>
        </div>
        <div className="flex size-10 items-center justify-center rounded-lg bg-muted text-muted-foreground [&_svg]:size-5">
          {icon}
        </div>
      </CardContent>
    </Card>
  );
}

export function StatsCards({ stats }: { stats: DashboardStatsData }) {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <StatCard label="Items" value={stats.items} icon={<Layers />} />
      <StatCard label="Collections" value={stats.collections} icon={<FolderOpen />} />
      <StatCard label="Favorite Items" value={stats.favoriteItems} icon={<Star />} />
      <StatCard label="Favorite Collections" value={stats.favoriteCollections} icon={<Star />} />
    </div>
  );
}
