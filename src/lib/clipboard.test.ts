import { afterEach, describe, expect, it, vi } from "vitest";
import { toast } from "sonner";

import { copyToClipboard } from "./clipboard";

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

function stubClipboard(writeText: (text: string) => Promise<void>) {
  vi.stubGlobal("navigator", { clipboard: { writeText: vi.fn(writeText) } });
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("copyToClipboard", () => {
  it("writes the text and shows a success toast", async () => {
    stubClipboard(async () => {});
    await expect(copyToClipboard("npm run dev")).resolves.toBe(true);
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith("npm run dev");
    expect(toast.success).toHaveBeenCalledWith("Copied to clipboard");
  });

  it("shows an error toast when the clipboard rejects", async () => {
    stubClipboard(async () => {
      throw new Error("denied");
    });
    await expect(copyToClipboard("x")).resolves.toBe(false);
    expect(toast.error).toHaveBeenCalledWith("Could not copy to clipboard");
    expect(toast.success).not.toHaveBeenCalled();
  });
});
