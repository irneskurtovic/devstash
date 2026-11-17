import { toast } from "sonner";

// Copies text and reports the outcome as a toast. Resolves to whether it worked.
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard");
    return true;
  } catch {
    toast.error("Could not copy to clipboard");
    return false;
  }
}
