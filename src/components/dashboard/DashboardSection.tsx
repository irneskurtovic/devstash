import type { ReactNode } from "react";
import Link from "next/link";

interface DashboardSectionProps {
  title: string;
  icon?: ReactNode;
  viewAllHref?: string;
  children: ReactNode;
}

export function DashboardSection({ title, icon, viewAllHref, children }: DashboardSectionProps) {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          {icon}
          {title}
        </h2>
        {viewAllHref && (
          <Link href={viewAllHref} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
            View all
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}
