import { FOOTER_COLUMNS } from "@/components/home/home-content";
import { HomeLink } from "@/components/home/HomeLink";
import { Container } from "@/components/home/HomeSection";
import { Logo } from "@/components/home/Logo";

// Cached so the year doesn't make the page dynamic (Cache Components rejects new Date() in prerender).
async function CurrentYear() {
  "use cache";
  return new Date().getFullYear();
}

export function HomeFooter() {
  return (
    <footer className="border-t pt-14 pb-7 text-sm text-muted-foreground">
      <Container className="grid grid-cols-2 gap-8 md:grid-cols-[2fr_1fr_1fr]">
        <div className="col-span-full md:col-span-1">
          <Logo />
          <p className="mt-3.5 max-w-[280px]">One fast, searchable hub for all your developer knowledge.</p>
        </div>
        {FOOTER_COLUMNS.map((column) => (
          <nav key={column.title} aria-label={column.title} className="flex flex-col gap-2.5">
            <h4 className="mb-1 font-bold text-foreground">{column.title}</h4>
            {column.links.map((link) => (
              <HomeLink key={link.href} href={link.href} className="w-fit transition-colors hover:text-foreground">
                {link.label}
              </HomeLink>
            ))}
          </nav>
        ))}
      </Container>
      <Container>
        <p className="mt-12 border-t pt-6 text-[13px] text-zinc-500">
          &copy; <CurrentYear /> DevStash. All rights reserved.
        </p>
      </Container>
    </footer>
  );
}
