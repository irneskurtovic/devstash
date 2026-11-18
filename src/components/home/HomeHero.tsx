import { ArrowRight } from "lucide-react";

import { ChaosPanel } from "@/components/home/ChaosPanel";
import { DashboardPreview } from "@/components/home/DashboardPreview";
import { HomeButton } from "@/components/home/HomeLink";
import { Container, Eyebrow, Lead } from "@/components/home/HomeSection";
import { Reveal } from "@/components/home/Reveal";

export function HomeHero() {
  return (
    <section className="relative overflow-hidden pt-28 pb-18 md:pt-34 md:pb-24">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-[-10%] top-[-20%] h-155 bg-[radial-gradient(40%_50%_at_30%_30%,rgb(59_130_246/0.16),transparent_70%),radial-gradient(35%_45%_at_70%_20%,rgb(236_72_153/0.1),transparent_70%)]"
      />
      <Container className="relative">
        <Reveal className="mx-auto max-w-[760px] text-center">
          <Eyebrow>Your developer knowledge hub</Eyebrow>
          <h1 className="text-[clamp(38px,6vw,64px)] leading-[1.15] font-extrabold tracking-tight">
            Stop Losing Your{" "}
            <span className="bg-linear-to-r from-blue-500 via-indigo-500 to-pink-500 bg-clip-text text-transparent">
              Developer Knowledge
            </span>
          </h1>
          <Lead className="mx-auto mt-5 max-w-[620px]">
            Snippets in VS Code, prompts in chat histories, commands in bash history, links in a hundred browser tabs.
            DevStash pulls it all into one fast, searchable place.
          </Lead>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <HomeButton href="/register" size="lg">
              Start for free
            </HomeButton>
            <HomeButton href="#features" variant="outline" size="lg">
              See how it works
            </HomeButton>
          </div>
        </Reveal>

        <Reveal className="mt-12 grid items-center justify-items-center gap-6 md:mt-16 md:grid-cols-[1fr_auto_1fr]">
          <ChaosPanel />
          <div
            aria-hidden
            className="grid size-14 place-items-center rounded-full bg-linear-to-br from-blue-500 to-indigo-500 text-white motion-safe:animate-arrow-pulse"
          >
            <ArrowRight className="size-6.5 rotate-90 md:rotate-0" strokeWidth={2.4} />
          </div>
          <DashboardPreview />
        </Reveal>
      </Container>
    </section>
  );
}
