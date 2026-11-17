"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { saveEditorPreferences } from "@/actions/editor-preferences";
import { useSetEditorPreferences } from "@/components/settings/EditorPreferencesProvider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  EDITOR_FONT_SIZES,
  EDITOR_TAB_SIZES,
  EDITOR_THEME_LABELS,
  EDITOR_THEMES,
} from "@/lib/constants/editor-preferences";
import type { EditorPreferences } from "@/types/editor-preferences";

const FONT_SIZE_ITEMS = EDITOR_FONT_SIZES.map((size) => ({ value: size, label: `${size}px` }));
const TAB_SIZE_ITEMS = EDITOR_TAB_SIZES.map((size) => ({ value: size, label: `${size} spaces` }));
const THEME_ITEMS = EDITOR_THEMES.map((theme) => ({ value: theme, label: EDITOR_THEME_LABELS[theme] }));

interface SettingRowProps {
  label: string;
  description: string;
  children: (ids: { labelId: string; descriptionId: string }) => ReactNode;
}

function SettingRow({ label, description, children }: SettingRowProps) {
  const id = useId();
  const ids = { labelId: `${id}-label`, descriptionId: `${id}-description` };

  return (
    <div className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
      <div className="min-w-0">
        <p id={ids.labelId} className="text-sm font-medium">
          {label}
        </p>
        <p id={ids.descriptionId} className="text-sm text-muted-foreground">
          {description}
        </p>
      </div>
      {children(ids)}
    </div>
  );
}

interface PreferenceSelectProps<T extends string | number> {
  value: T;
  items: { value: T; label: string }[];
  onChange: (value: T) => void;
  labelId: string;
  descriptionId: string;
}

function PreferenceSelect<T extends string | number>({
  value,
  items,
  onChange,
  labelId,
  descriptionId,
}: PreferenceSelectProps<T>) {
  return (
    <Select items={items} value={value} onValueChange={(next) => next !== null && onChange(next as T)}>
      <SelectTrigger className="w-36 shrink-0" aria-labelledby={labelId} aria-describedby={descriptionId}>
        <SelectValue />
      </SelectTrigger>
      {/* Open below the trigger (Base UI's equivalent of Radix position="popper"), not over it. */}
      <SelectContent side="bottom" sideOffset={4} alignItemWithTrigger={false}>
        {items.map((item) => (
          <SelectItem key={item.value} value={item.value}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

// Each change applies to open editors immediately and saves in the background; a failed save reverts it.
export function EditorPreferencesForm({ initialPreferences }: { initialPreferences: EditorPreferences }) {
  const [preferences, setPreferences] = useState(initialPreferences);
  const savedRef = useRef(initialPreferences);
  const setContextPreferences = useSetEditorPreferences();

  async function update<K extends keyof EditorPreferences>(key: K, value: EditorPreferences[K]) {
    if (preferences[key] === value) return;
    const next = { ...preferences, [key]: value };
    setPreferences(next);
    setContextPreferences(next);

    const result = await saveEditorPreferences(next);
    if (result.success && result.data) {
      savedRef.current = result.data;
      toast.success("Editor settings saved");
      return;
    }
    setPreferences(savedRef.current);
    setContextPreferences(savedRef.current);
    toast.error(result.error ?? "Couldn't save your editor settings. Please try again.");
  }

  return (
    <div className="divide-y">
      <SettingRow label="Font size" description="Text size in code editors.">
        {(ids) => (
          <PreferenceSelect
            {...ids}
            value={preferences.fontSize}
            items={FONT_SIZE_ITEMS}
            onChange={(value) => void update("fontSize", value)}
          />
        )}
      </SettingRow>
      <SettingRow label="Tab size" description="Spaces inserted by the Tab key.">
        {(ids) => (
          <PreferenceSelect
            {...ids}
            value={preferences.tabSize}
            items={TAB_SIZE_ITEMS}
            onChange={(value) => void update("tabSize", value)}
          />
        )}
      </SettingRow>
      <SettingRow label="Theme" description="Syntax highlighting colors.">
        {(ids) => (
          <PreferenceSelect
            {...ids}
            value={preferences.theme}
            items={THEME_ITEMS}
            onChange={(value) => void update("theme", value)}
          />
        )}
      </SettingRow>
      <SettingRow label="Word wrap" description="Wrap long lines instead of scrolling sideways.">
        {({ labelId, descriptionId }) => (
          <Switch
            checked={preferences.wordWrap}
            onCheckedChange={(checked) => void update("wordWrap", checked)}
            aria-labelledby={labelId}
            aria-describedby={descriptionId}
          />
        )}
      </SettingRow>
      <SettingRow label="Minimap" description="Show a code overview along the right edge.">
        {({ labelId, descriptionId }) => (
          <Switch
            checked={preferences.minimap}
            onCheckedChange={(checked) => void update("minimap", checked)}
            aria-labelledby={labelId}
            aria-describedby={descriptionId}
          />
        )}
      </SettingRow>
    </div>
  );
}
