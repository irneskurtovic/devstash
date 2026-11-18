// Only this much item content is sent to the model.
export const AI_CONTENT_LIMIT = 2_000;

export function truncateContent(content: string, limit = AI_CONTENT_LIMIT): string {
  return content.length > limit ? `${content.slice(0, limit)}\n…[truncated]` : content;
}

export type PromptField = [name: string, value: string | null | undefined];

// Item fields as XML-like blocks (user data, delimited so the model treats it as data); empty fields skipped.
export function formatPromptFields(fields: PromptField[]): string[] {
  return fields
    .filter(([, value]) => value && value.trim())
    .map(([name, value]) => `<${name}>\n${value}\n</${name}>`);
}
