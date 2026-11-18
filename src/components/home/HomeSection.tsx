import type { ReactNode } from "react";

import { Reveal } from "@/components/home/Reveal";
import { cn } from "@/lib/utils";

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-[1180px] px-4 sm:px-6", className)}>{children}</div>;
}

interface HomeSectionProps {
  id?: string;
  children: ReactNode;
  className?: string;
  containerClassName?: string;
}

// Page section with the shared vertical rhythm; scroll-mt keeps anchors clear of the fixed nav.
export function HomeSection({ id, children, className, containerClassName }: HomeSectionProps) {
  return (
    <section id={id} className={cn("scroll-mt-16 py-18 md:py-26", className)}>
      <Container className={containerClassName}>{children}</Container>
    </section>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="mb-3.5 text-[13px] font-semibold tracking-[0.08em] text-blue-500 uppercase">{children}</p>;
}

export function Lead({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("text-lg text-muted-foreground", className)}>{children}</p>;
}

export const SECTION_TITLE_CLASS = "text-[clamp(30px,4vw,42px)] leading-tight font-bold tracking-tight";

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  lead?: string;
  children?: ReactNode;
}

export function SectionHeading({ eyebrow, title, lead, children }: SectionHeadingProps) {
  return (
    <Reveal className="mx-auto mb-14 max-w-[640px] text-center">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className={SECTION_TITLE_CLASS}>{title}</h2>
      {lead && <Lead className="mt-3.5">{lead}</Lead>}
      {children}
    </Reveal>
  );
}
