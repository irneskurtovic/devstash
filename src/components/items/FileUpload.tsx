"use client";

import { useEffect, useRef, useState } from "react";
import { FileText, ImageIcon, Upload, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatFileSize, uploadAccept, uploadHint, validateUpload, type UploadItemType } from "@/lib/file-uploads";
import { UploadAbortedError, uploadFile } from "@/lib/upload-client";
import { cn } from "@/lib/utils";
import type { UploadResultData } from "@/types/upload";

interface FileUploadProps {
  id?: string;
  typeName: UploadItemType;
  value: UploadResultData | null;
  onChange: (value: UploadResultData | null) => void;
  onUploadingChange?: (uploading: boolean) => void;
  disabled?: boolean;
  // Server-side error for this field; the surrounding ItemFormField shows its message.
  invalid?: boolean;
  describedBy?: string;
}

interface Selected {
  name: string;
  size: number;
  previewUrl: string | null;
}

// Drag-and-drop (or click to browse) upload to R2 with a progress bar, then an image preview or file info.
export function FileUpload({ id, typeName, value, onChange, onUploadingChange, disabled, invalid, describedBy }: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const [selected, setSelected] = useState<Selected | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const uploading = progress !== null;
  const isImage = typeName === "image";

  useEffect(() => () => abortRef.current?.abort(), []);

  useEffect(() => {
    const url = selected?.previewUrl;
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [selected?.previewUrl]);

  function setUploading(next: number | null) {
    setProgress(next);
    onUploadingChange?.(next !== null);
  }

  async function startUpload(file: File) {
    const validationError = validateUpload(typeName, file);
    if (validationError) {
      setLocalError(validationError);
      return;
    }

    setLocalError(null);
    onChange(null);
    setSelected({ name: file.name, size: file.size, previewUrl: isImage ? URL.createObjectURL(file) : null });
    const controller = new AbortController();
    abortRef.current = controller;
    setUploading(0);

    try {
      onChange(await uploadFile(file, typeName, setProgress, controller.signal));
    } catch (uploadError) {
      setSelected(null);
      if (!(uploadError instanceof UploadAbortedError)) {
        setLocalError(uploadError instanceof Error ? uploadError.message : "Upload failed.");
      }
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
      setUploading(null);
    }
  }

  function handleFiles(files: FileList | null) {
    const file = files?.[0];
    if (file && !disabled && !uploading) void startUpload(file);
  }

  function clear() {
    abortRef.current?.abort();
    setSelected(null);
    setLocalError(null);
    onChange(null);
  }

  const Icon = isImage ? ImageIcon : FileText;

  if (selected) {
    return (
      <div className="space-y-2">
        <div className="overflow-hidden rounded-lg border bg-muted/30">
          {selected.previewUrl && (
            // eslint-disable-next-line @next/next/no-img-element -- local blob preview
            <img src={selected.previewUrl} alt={`Preview of ${selected.name}`} className="max-h-56 w-full bg-black/20 object-contain" />
          )}
          <div className="flex items-center gap-3 p-3">
            <Icon className="size-5 shrink-0 text-muted-foreground" aria-hidden />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{selected.name}</p>
              <p className="text-xs text-muted-foreground">
                {formatFileSize(selected.size)}
                {uploading ? ` · Uploading ${progress}%` : value ? " · Uploaded" : ""}
              </p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={clear}
              disabled={disabled}
              aria-label={uploading ? "Cancel upload" : `Remove ${selected.name}`}
            >
              <X />
            </Button>
          </div>
          {uploading && (
            <progress
              value={progress}
              max={100}
              aria-label={`Uploading ${selected.name}`}
              className="block h-1 w-full appearance-none bg-muted [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:bg-primary [&::-webkit-progress-value]:transition-[width]"
            />
          )}
        </div>
        {localError && <p className="text-sm text-destructive">{localError}</p>}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <button
        id={id}
        type="button"
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          handleFiles(event.dataTransfer.files);
        }}
        aria-describedby={describedBy}
        className={cn(
          "flex w-full flex-col items-center gap-2 rounded-lg border border-dashed px-4 py-8 text-center transition-colors",
          "hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none disabled:opacity-50",
          dragging && "border-primary bg-muted/50",
          (localError || invalid) && "border-destructive",
        )}
      >
        <Upload className="size-6 text-muted-foreground" aria-hidden />
        <span className="text-sm font-medium">
          Drop {isImage ? "an image" : "a file"} here or <span className="text-primary">browse</span>
        </span>
        <span className="text-xs text-muted-foreground">{uploadHint(typeName)}</span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={uploadAccept(typeName)}
        className="hidden"
        tabIndex={-1}
        onChange={(event) => {
          handleFiles(event.target.files);
          event.target.value = "";
        }}
      />
      {localError && <p className="text-sm text-destructive">{localError}</p>}
    </div>
  );
}
