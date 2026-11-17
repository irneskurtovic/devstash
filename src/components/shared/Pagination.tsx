import Link from "next/link";
import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { pageHref, paginationRange } from "@/lib/pagination";

interface PaginationProps {
  // Path of the list page; page links add `?page=n` to it.
  basePath: string;
  page: number;
  pageCount: number;
  className?: string;
}

const DISABLED_CLASS = "pointer-events-none opacity-50";

interface StepLinkProps {
  href: string | null;
  direction: "previous" | "next";
}

// Previous / Next link, greyed out and not focusable when there is no page that way.
function StepLink({ href, direction }: StepLinkProps) {
  const label = direction === "previous" ? "Previous" : "Next";
  const content =
    direction === "previous" ? (
      <>
        <ChevronLeft />
        <span className="hidden sm:inline">{label}</span>
      </>
    ) : (
      <>
        <span className="hidden sm:inline">{label}</span>
        <ChevronRight />
      </>
    );
  const className = buttonVariants({ variant: "ghost" });

  if (!href) {
    return (
      <span aria-disabled="true" aria-label={`${label} page`} className={cn(className, DISABLED_CLASS)}>
        {content}
      </span>
    );
  }
  return (
    <Link href={href} aria-label={`${label} page`} className={className}>
      {content}
    </Link>
  );
}

// Numbered page links with Previous / Next for a paginated list. Hidden when there is a single page.
export function Pagination({ basePath, page, pageCount, className }: PaginationProps) {
  if (pageCount <= 1) return null;

  return (
    <nav aria-label="Pagination" className={cn("flex items-center justify-center gap-1", className)}>
      <StepLink direction="previous" href={page > 1 ? pageHref(basePath, page - 1) : null} />
      <ul className="flex items-center gap-1">
        {paginationRange(page, pageCount).map((link, index) =>
          link === "ellipsis" ? (
            <li key={`ellipsis-${index}`} aria-hidden="true" className="flex size-8 items-center justify-center text-muted-foreground">
              <MoreHorizontal className="size-4" />
            </li>
          ) : (
            <li key={link}>
              <Link
                href={pageHref(basePath, link)}
                aria-label={`Page ${link}`}
                aria-current={link === page ? "page" : undefined}
                className={buttonVariants({ variant: link === page ? "outline" : "ghost", size: "icon" })}
              >
                {link}
              </Link>
            </li>
          ),
        )}
      </ul>
      <StepLink direction="next" href={page < pageCount ? pageHref(basePath, page + 1) : null} />
    </nav>
  );
}
