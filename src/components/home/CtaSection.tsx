import { HomeButton } from "@/components/home/HomeLink";
import { HomeSection, Lead, SECTION_TITLE_CLASS } from "@/components/home/HomeSection";
import { Reveal } from "@/components/home/Reveal";

export function CtaSection() {
  return (
    <HomeSection className="pt-10 md:pt-10">
      <Reveal className="mx-auto max-w-[860px] rounded-3xl border bg-sidebar bg-[radial-gradient(60%_80%_at_50%_0%,rgb(59_130_246/0.2),transparent_70%)] px-8 py-16 text-center">
        <h2 className={SECTION_TITLE_CLASS}>Ready to Organize Your Knowledge?</h2>
        <Lead className="mt-3.5 mb-7.5">Bring your snippets, prompts and commands home. It takes less than a minute.</Lead>
        <HomeButton href="/register" size="lg">
          Create your free account
        </HomeButton>
      </Reveal>
    </HomeSection>
  );
}
