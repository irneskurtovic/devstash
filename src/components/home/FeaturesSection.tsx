import { FEATURES, typeStyle, type Feature } from "@/components/home/home-content";
import { HomeSection, SectionHeading } from "@/components/home/HomeSection";
import { Reveal } from "@/components/home/Reveal";
import { cn } from "@/lib/utils";

function FeatureCard({ feature }: { feature: Feature }) {
  const { icon: Icon } = feature;
  const { textClass, bgClass } = typeStyle(feature.type);

  return (
    <Reveal className="h-full">
      <article className="h-full rounded-[14px] border bg-sidebar p-7 transition-[border-color,translate,box-shadow] duration-300 hover:-translate-y-0.75 hover:border-zinc-600 hover:shadow-2xl hover:shadow-black/40 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
        <div className={cn("mb-4.5 grid size-11 place-items-center rounded-[11px]", bgClass, textClass)}>
          <Icon className="size-5.5" aria-hidden />
        </div>
        <h3 className="mb-2 text-lg font-bold tracking-tight">{feature.title}</h3>
        <p className="text-[15px] text-muted-foreground">{feature.description}</p>
      </article>
    </Reveal>
  );
}

export function FeaturesSection() {
  return (
    <HomeSection id="features">
      <SectionHeading
        eyebrow="Features"
        title="Everything you reach for, in one place"
        lead="Every item has a type, every type has a home, and everything is one search away."
      />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((feature) => (
          <FeatureCard key={feature.title} feature={feature} />
        ))}
      </div>
    </HomeSection>
  );
}
