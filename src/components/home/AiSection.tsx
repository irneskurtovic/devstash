import { Checklist } from "@/components/home/Checklist";
import { EditorMockup } from "@/components/home/EditorMockup";
import { AI_FEATURES } from "@/components/home/home-content";
import { HomeSection, Lead, SECTION_TITLE_CLASS } from "@/components/home/HomeSection";
import { Reveal } from "@/components/home/Reveal";
import { Badge } from "@/components/ui/badge";

export function AiSection() {
  return (
    <HomeSection
      id="ai"
      className="border-y bg-[#0f0f12]"
      containerClassName="grid grid-cols-[minmax(0,1fr)] items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-14"
    >
      <Reveal>
        <Badge className="mb-4.5 h-auto border-amber-500/40 bg-amber-500/12 px-3 py-1 text-xs font-bold tracking-[0.06em] text-amber-500 uppercase">
          Pro Feature
        </Badge>
        <h2 className={SECTION_TITLE_CLASS}>Let AI do the organizing</h2>
        <Lead className="mt-3.5 mb-7">Save something once and DevStash takes care of the busywork.</Lead>
        <Checklist items={AI_FEATURES} />
      </Reveal>
      <Reveal>
        <EditorMockup />
      </Reveal>
    </HomeSection>
  );
}
