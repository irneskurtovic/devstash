import { NAV_LINKS } from "@/components/home/home-content";
import { HomeNav } from "@/components/home/HomeNav";
import { Container } from "@/components/home/HomeSection";
import { Logo } from "@/components/home/Logo";
import { NavAuthActions } from "@/components/home/NavAuthActions";

export function HomeHeader() {
  return (
    <HomeNav>
      <Container className="flex h-full items-center gap-8">
        <Logo />
        <nav aria-label="Main" className="hidden gap-6 text-sm text-muted-foreground md:flex">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href} className="transition-colors hover:text-foreground">
              {link.label}
            </a>
          ))}
        </nav>
        <div className="ml-auto flex gap-2">
          <NavAuthActions />
        </div>
      </Container>
    </HomeNav>
  );
}
