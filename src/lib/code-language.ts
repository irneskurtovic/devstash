// Free-text item languages (e.g. "ts", "bash") → Monaco language ids.
const LANGUAGE_ALIASES: Record<string, string> = {
  ts: "typescript",
  tsx: "typescript",
  typescript: "typescript",
  js: "javascript",
  jsx: "javascript",
  mjs: "javascript",
  cjs: "javascript",
  javascript: "javascript",
  node: "javascript",
  sh: "shell",
  bash: "shell",
  zsh: "shell",
  shell: "shell",
  terminal: "shell",
  ps: "powershell",
  ps1: "powershell",
  pwsh: "powershell",
  powershell: "powershell",
  py: "python",
  python: "python",
  rb: "ruby",
  ruby: "ruby",
  rs: "rust",
  rust: "rust",
  go: "go",
  golang: "go",
  java: "java",
  kt: "kotlin",
  kotlin: "kotlin",
  cs: "csharp",
  "c#": "csharp",
  csharp: "csharp",
  c: "c",
  cpp: "cpp",
  "c++": "cpp",
  php: "php",
  swift: "swift",
  sql: "sql",
  postgres: "pgsql",
  postgresql: "pgsql",
  pgsql: "pgsql",
  mysql: "mysql",
  html: "html",
  css: "css",
  scss: "scss",
  less: "less",
  json: "json",
  yml: "yaml",
  yaml: "yaml",
  xml: "xml",
  md: "markdown",
  markdown: "markdown",
  dockerfile: "dockerfile",
  docker: "dockerfile",
  graphql: "graphql",
  gql: "graphql",
  ini: "ini",
  toml: "ini",
  env: "ini",
};

export const PLAINTEXT_LANGUAGE = "plaintext";

export interface LanguageOption {
  // Stored item language; null means plain text (no language).
  value: string | null;
  label: string;
}

// Languages offered in the item form dropdown. Values are keys of LANGUAGE_ALIASES.
export const CODE_LANGUAGE_OPTIONS: readonly LanguageOption[] = [
  { value: null, label: "Plain text" },
  { value: "bash", label: "Bash" },
  { value: "c", label: "C" },
  { value: "cpp", label: "C++" },
  { value: "csharp", label: "C#" },
  { value: "css", label: "CSS" },
  { value: "dockerfile", label: "Dockerfile" },
  { value: "go", label: "Go" },
  { value: "graphql", label: "GraphQL" },
  { value: "html", label: "HTML" },
  { value: "ini", label: "INI / TOML" },
  { value: "java", label: "Java" },
  { value: "javascript", label: "JavaScript" },
  { value: "json", label: "JSON" },
  { value: "kotlin", label: "Kotlin" },
  { value: "markdown", label: "Markdown" },
  { value: "php", label: "PHP" },
  { value: "powershell", label: "PowerShell" },
  { value: "python", label: "Python" },
  { value: "ruby", label: "Ruby" },
  { value: "rust", label: "Rust" },
  { value: "scss", label: "SCSS" },
  { value: "sql", label: "SQL" },
  { value: "swift", label: "Swift" },
  { value: "typescript", label: "TypeScript" },
  { value: "xml", label: "XML" },
  { value: "yaml", label: "YAML" },
];

// Dropdown value for an item's language: a listed option's value (matched case-insensitively),
// the trimmed value itself when it isn't listed, or null when empty.
export function languageSelectValue(language: string | null | undefined): string | null {
  const trimmed = language?.trim();
  if (!trimmed) return null;
  const listed = CODE_LANGUAGE_OPTIONS.find((option) => option.value === trimmed.toLowerCase());
  return listed ? listed.value : trimmed;
}

// Dropdown options for a form; a language saved earlier that isn't listed is kept as an extra option.
export function languageSelectOptions(language: string | null | undefined): LanguageOption[] {
  const value = languageSelectValue(language);
  const listed = CODE_LANGUAGE_OPTIONS.some((option) => option.value === value);
  return listed ? [...CODE_LANGUAGE_OPTIONS] : [...CODE_LANGUAGE_OPTIONS, { value, label: value as string }];
}

// Monaco language id for an item's language field; unknown or empty → plaintext.
export function toMonacoLanguage(language: string | null | undefined): string {
  const key = language?.trim().toLowerCase();
  if (!key) return PLAINTEXT_LANGUAGE;
  return LANGUAGE_ALIASES[key] ?? PLAINTEXT_LANGUAGE;
}
