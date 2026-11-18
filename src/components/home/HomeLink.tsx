import Link from "next/link";
import type { ReactNode } from "react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface HomeLinkProps {
  href: string;
  children: ReactNode;
  className?: string;
  "aria-label"?: string;
}

// In-page anchors (#features) stay plain links so the browser scrolls; routes use next/link.
export function HomeLink({ href, ...props }: HomeLinkProps) {
  if (href.startsWith("#")) return <a href={href} {...props} />;
  return <Link href={href} {...props} />;
}

export const HOME_BUTTON_VARIANT_CLASSES = {
  primary:
    "border-0 bg-linear-to-br from-blue-500 to-indigo-500 font-semibold text-white shadow-lg shadow-indigo-500/40 hover:-translate-y-px hover:shadow-indigo-500/60 motion-reduce:hover:translate-y-0",
  outline: "font-semibold",
  ghost: "text-muted-foreground",
} as const;

interface HomeButtonProps extends HomeLinkProps {
  variant?: keyof typeof HOME_BUTTON_VARIANT_CLASSES;
  size?: "default" | "lg";
  block?: boolean;
}

export function HomeButton({ variant = "primary", size = "default", block, className, ...props }: HomeButtonProps) {
  return (
    <HomeLink
      className={cn(
        buttonVariants({ variant: variant === "primary" ? "default" : variant }),
        "h-9 rounded-[10px] px-4",
        size === "lg" && "h-11 px-5 text-[15px]",
        block && "w-full",
        HOME_BUTTON_VARIANT_CLASSES[variant],
        className,
      )}
      {...props}
    />
  );
}
