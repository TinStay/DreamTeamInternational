"use client";

import * as React from "react";
import { IconFileText, IconPhoto, IconUpload, IconX } from "@tabler/icons-react";

import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { useLanguage } from "@/lib/i18n/language-context";
import {
  BRIEF_ACCEPT,
  BRIEF_MAX_FILES_PER_FIELD,
  BRIEF_MAX_FILE_BYTES,
  BRIEF_MAX_TOTAL_BYTES,
  isAllowedBriefFile,
} from "@/lib/quote-form/constants";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function isImageName(name: string): boolean {
  return /\.(png|jpe?g|webp|gif|heic|tiff?|svg)$/i.test(name);
}

export type FileUploadFieldProps = {
  id: string;
  files: File[];
  onChange: (files: File[]) => void;
  /** Bytes already used by the *other* upload field (shared total budget). */
  otherBytes?: number;
  /** A link in place of a file that is too big to attach. */
  link: string;
  onLink: (link: string) => void;
  className?: string;
};

/**
 * Drag & drop / click-to-browse upload for a project's brief (script + reference
 * assets): an extension list, a size per file, a file count per field and a
 * shared total. The files go straight to Supabase Storage. Under it, a field for a
 * link to anything bigger.
 */
export function FileUploadField({
  id,
  files,
  onChange,
  otherBytes = 0,
  link,
  onLink,
  className,
}: FileUploadFieldProps) {
  const { t } = useLanguage();
  const u = t.quoteForm.upload;
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  function addFiles(incoming: FileList | File[]) {
    const next = [...files];
    let nextError: string | null = null;
    let total =
      otherBytes + next.reduce((sum, f) => sum + f.size, 0);

    for (const file of Array.from(incoming)) {
      // Skip duplicates first (repeated drops must not trip count/size errors).
      if (next.some((f) => f.name === file.name && f.size === file.size)) continue;
      if (next.length >= BRIEF_MAX_FILES_PER_FIELD) {
        nextError = u.errorCount;
        break;
      }
      if (!isAllowedBriefFile(file.name)) {
        nextError = u.errorType;
        continue;
      }
      if (file.size > BRIEF_MAX_FILE_BYTES) {
        nextError = u.errorFileTooLarge.replace("{name}", file.name);
        continue;
      }
      if (total + file.size > BRIEF_MAX_TOTAL_BYTES) {
        nextError = u.errorTooLarge;
        continue;
      }
      next.push(file);
      total += file.size;
    }

    setError(nextError);
    onChange(next);
  }

  function removeFile(index: number) {
    setError(null);
    onChange(files.filter((_, i) => i !== index));
  }

  return (
    <div className={cn("min-w-0", className)}>
      <div
        role="button"
        tabIndex={0}
        aria-label={`${u.drop} ${u.browse}`}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          addFiles(e.dataTransfer.files);
        }}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed px-4 py-6 text-center shadow-input-soft transition-colors",
          "focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
          dragOver
            ? "border-primary/70 bg-primary/5"
            : "border-border/70 bg-card-elevated hover:border-primary/40"
        )}
      >
        <span
          className="flex size-9 items-center justify-center rounded-full bg-muted text-muted-foreground"
          aria-hidden
        >
          <IconUpload className="size-4.5" />
        </span>
        <p className="text-sm text-foreground">
          {u.drop}{" "}
          <span className="font-semibold text-section-accent">{u.browse}</span>
        </p>
        <p className="text-xs text-muted-foreground">{u.hint}</p>
        <input
          ref={inputRef}
          id={id}
          type="file"
          multiple
          accept={BRIEF_ACCEPT}
          className="hidden"
          onChange={(e) => {
            if (e.target.files) addFiles(e.target.files);
            // Allow re-selecting the same file after removing it.
            e.target.value = "";
          }}
        />
      </div>

      {error ? (
        <p role="alert" className="mt-2 text-xs font-medium text-destructive">
          {error}
        </p>
      ) : null}

      <label htmlFor={`${id}-link`} className="mt-3 mb-1.5 block text-[13px] text-muted-foreground">
        {u.linkLabel}
      </label>
      <Input
        id={`${id}-link`}
        value={link}
        onChange={(e) => onLink(e.target.value)}
        placeholder={u.linkPh}
        inputMode="url"
        maxLength={1000}
        aria-describedby={`${id}-link-hint`}
        className="h-9 border-border/40 bg-card-elevated"
      />
      <p id={`${id}-link-hint`} className="mt-1.5 text-xs text-muted-foreground">{u.linkHint}</p>

      {files.length > 0 ? (
        <ul className="mt-3 space-y-2">
          {files.map((file, index) => (
            <li
              key={`${file.name}-${file.size}`}
              className="flex items-center gap-2.5 rounded-xl border border-border/50 bg-card-elevated px-3 py-2"
            >
              <span className="text-muted-foreground" aria-hidden>
                {isImageName(file.name) ? (
                  <IconPhoto className="size-4.5" />
                ) : (
                  <IconFileText className="size-4.5" />
                )}
              </span>
              <span className="min-w-0 flex-1 truncate text-sm text-foreground">
                {file.name}
              </span>
              <span className="shrink-0 text-xs text-muted-foreground">
                {formatBytes(file.size)}
              </span>
              <button
                type="button"
                onClick={() => removeFile(index)}
                aria-label={u.remove}
                title={u.remove}
                className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
              >
                <IconX className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
