"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { languageSelectOptions, languageSelectValue } from "@/lib/code-language";

interface LanguageSelectProps {
  id: string;
  value: string;
  // Called with the stored language; "" for plain text.
  onChange: (value: string) => void;
  invalid?: boolean;
  describedBy?: string;
}

// Language dropdown for code items; the code editor highlights with the selected language.
export function LanguageSelect({ id, value, onChange, invalid, describedBy }: LanguageSelectProps) {
  const items = languageSelectOptions(value);

  return (
    <Select items={items} value={languageSelectValue(value)} onValueChange={(next) => onChange(next ?? "")}>
      <SelectTrigger
        id={id}
        className="w-full sm:w-56"
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
      >
        <SelectValue />
      </SelectTrigger>
      {/* Open below the trigger, not over it; long list scrolls. */}
      <SelectContent side="bottom" sideOffset={4} alignItemWithTrigger={false} className="max-h-72">
        {items.map((item) => (
          <SelectItem key={item.value ?? "plaintext"} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
