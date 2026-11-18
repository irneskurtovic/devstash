import type { Metadata } from "next";

import { AiSection } from "@/components/home/AiSection";
import { CtaSection } from "@/components/home/CtaSection";
import { FeaturesSection } from "@/components/home/FeaturesSection";
import { HomeFooter } from "@/components/home/HomeFooter";
import { HomeHeader } from "@/components/home/HomeHeader";
import { HomeHero } from "@/components/home/HomeHero";
import { PricingSection } from "@/components/home/PricingSection";

export const metadata: Metadata = {
  title: "DevStash · Your developer knowledge hub",
  description:
    "One fast, searchable, AI-enhanced hub for your code snippets, AI prompts, commands, notes, files, images and links.",
};

export default function HomePage() {
  return (
    <div data-home-page>
      <HomeHeader />
      <main>
        <HomeHero />
        <FeaturesSection />
        <AiSection />
        <PricingSection />
        <CtaSection />
      </main>
      <HomeFooter />
    </div>
  );
}
