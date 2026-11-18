import { Sparkles } from "lucide-react";
import type { ReactNode } from "react";

import { AiTags } from "@/components/home/AiTags";
import { AI_TAGS } from "@/components/home/home-content";

// Syntax token colors for the static code sample.
const Keyword = ({ children }: { children: ReactNode }) => <span className="text-purple-400">{children}</span>;
const Fn = ({ children }: { children: ReactNode }) => <span className="text-blue-400">{children}</span>;
const Type = ({ children }: { children: ReactNode }) => <span className="text-teal-400">{children}</span>;
const Num = ({ children }: { children: ReactNode }) => <span className="text-orange-400">{children}</span>;

const WINDOW_DOTS = ["bg-red-500", "bg-yellow-500", "bg-green-500"];

export function EditorMockup() {
  return (
    <div
      role="img"
      aria-label="Code editor showing AI generated tags for a snippet"
      className="overflow-hidden rounded-[14px] border bg-background shadow-2xl shadow-black/80"
    >
      <div className="flex items-center gap-1.75 border-b bg-sidebar px-3.5 py-2.75">
        {WINDOW_DOTS.map((color) => (
          <span key={color} className={`size-2.75 rounded-full ${color}`} />
        ))}
        <span className="ml-2.5 font-mono text-xs text-zinc-500">useDebounce.ts</span>
      </div>
      <pre className="overflow-x-auto p-5 font-mono text-[13px] leading-[1.7] text-zinc-300">
        <code>
          <Keyword>export function</Keyword> <Fn>useDebounce</Fn>&lt;<Type>T</Type>&gt;(value: <Type>T</Type>, delay ={" "}
          <Num>300</Num>) {"{"}
          {"\n  "}
          <Keyword>const</Keyword> [debounced, setDebounced] = <Fn>useState</Fn>(value);
          {"\n\n  "}
          <Fn>useEffect</Fn>(() =&gt; {"{"}
          {"\n    "}
          <Keyword>const</Keyword> id = <Fn>setTimeout</Fn>(() =&gt; <Fn>setDebounced</Fn>(value), delay);
          {"\n    "}
          <Keyword>return</Keyword> () =&gt; <Fn>clearTimeout</Fn>(id);
          {"\n  "}
          {"}"}, [value, delay]);
          {"\n\n  "}
          <Keyword>return</Keyword> debounced;
          {"\n}"}
        </code>
      </pre>
      <div className="border-t bg-sidebar px-5 pt-4 pb-5">
        <p className="mb-3 flex items-center gap-1.5 text-xs font-bold tracking-[0.06em] text-amber-500 uppercase">
          <Sparkles className="size-3.5" aria-hidden />
          AI Generated Tags
        </p>
        <AiTags tags={AI_TAGS} />
      </div>
    </div>
  );
}
