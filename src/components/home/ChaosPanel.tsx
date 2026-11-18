import { ChaosField } from "@/components/home/ChaosField";
import { CHAOS_TOOLS, type ChaosTool } from "@/components/home/home-content";
import { HeroPanel } from "@/components/home/HeroPanel";
import { cn } from "@/lib/utils";

function ToolIcon({ tool }: { tool: ChaosTool }) {
  return (
    <div
      data-chaos-icon
      className={cn(
        "absolute top-0 left-0 grid size-13 place-items-center rounded-xl border shadow-lg will-change-transform",
        tool.className,
      )}
    >
      <svg
        viewBox="0 0 24 24"
        className="size-6.5 fill-none stroke-current stroke-[1.8]"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        {tool.rects?.map((rect) => <rect key={`${rect.x}-${rect.y}`} {...rect} />)}
        {tool.circles?.map((circle) => <circle key={`${circle.cx}-${circle.cy}`} {...circle} />)}
        {tool.paths.map((d) => (
          <path key={d} d={d} />
        ))}
      </svg>
    </div>
  );
}

export function ChaosPanel() {
  const label = `Scattered tools: ${CHAOS_TOOLS.map((tool) => tool.name).join(", ")}`;

  return (
    <HeroPanel label="Your knowledge today...">
      <ChaosField label={label}>
        {CHAOS_TOOLS.map((tool) => (
          <ToolIcon key={tool.name} tool={tool} />
        ))}
      </ChaosField>
    </HeroPanel>
  );
}
