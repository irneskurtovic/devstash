import type { UploadItemType } from "@/lib/file-uploads";
import type { UploadResultData } from "@/types/upload";

interface UploadResponse {
  success: boolean;
  data: UploadResultData | null;
  error: string | null;
}

// Parses POST /api/upload's response; throws its error message (or a fallback) on failure.
export function parseUploadResponse(status: number, responseText: string): UploadResultData {
  let body: UploadResponse | null = null;
  try {
    body = JSON.parse(responseText) as UploadResponse;
  } catch {
    body = null;
  }
  if (status < 200 || status >= 300 || !body?.success || !body.data) {
    throw new Error(body?.error ?? (status === 413 ? "File is too large." : "Upload failed. Please try again."));
  }
  return body.data;
}

export class UploadAbortedError extends Error {
  constructor() {
    super("Upload cancelled");
    this.name = "UploadAbortedError";
  }
}

// Uploads through XMLHttpRequest, since fetch can't report upload progress. onProgress gets 0–100.
export function uploadFile(
  file: File,
  typeName: UploadItemType,
  onProgress: (percent: number) => void,
  signal?: AbortSignal,
): Promise<UploadResultData> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const form = new FormData();
    form.append("type", typeName);
    form.append("file", file);

    xhr.upload.addEventListener("progress", (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
    });
    xhr.addEventListener("load", () => {
      try {
        resolve(parseUploadResponse(xhr.status, xhr.responseText));
      } catch (error) {
        reject(error);
      }
    });
    xhr.addEventListener("error", () => reject(new Error("Upload failed. Check your connection and try again.")));
    xhr.addEventListener("abort", () => reject(new UploadAbortedError()));
    signal?.addEventListener("abort", () => xhr.abort(), { once: true });

    xhr.open("POST", "/api/upload");
    xhr.send(form);
  });
}
