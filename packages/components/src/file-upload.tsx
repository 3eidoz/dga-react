"use client";

import { useId, useRef, useState, type DragEvent, type HTMLAttributes, type ReactNode } from "react";
import { Button } from "./button.js";
import { cx } from "./cx.js";
import { ProgressBar } from "./progress-bar.js";

export type FileUploadItemStatus = "loading" | "uploaded" | "error";

/** One file in the list. The consumer owns this list and every status in it. */
export interface FileUploadItem {
  id: string;
  /** Untrusted text. Rendered as text only. */
  name: string;
  status: FileUploadItemStatus;
  /** The status in words, in the page language, for example "Uploading", "Uploaded" or "Failed". */
  statusLabel: string;
  /** 0 to 100 while `loading`. Leave it out when the progress is unknown. */
  progress?: number;
  /** Localized text of `progress`, for example "40%". */
  progressText?: string;
  /** Shown under the row when `status` is `error`, and linked to it with aria-describedby. */
  errorMessage?: ReactNode;
}

export type FileRejectionReason = "type" | "size" | "count";
export interface FileRejection {
  file: File;
  reason: FileRejectionReason;
}

export type FileUploadProps = Omit<HTMLAttributes<HTMLDivElement>, "onDrop" | "children"> & {
  /** Visible name of the field, for example "National ID copy". */
  label: ReactNode;
  /** Helper text, for example the accepted types and size. A hint only; the server must validate. */
  description?: ReactNode;
  /** Text on the button that opens the file chooser. */
  buttonLabel: string;
  /** Lead text of the drop zone (multiple mode), for example "Drag files here". */
  dropLabel?: ReactNode;
  /** Decorative icon in the drop zone. Hidden from assistive technology. */
  icon?: ReactNode;
  /** Accessible name of a row's remove button, for example `(name) => "Remove " + name`. */
  removeLabel: (name: string) => string;
  /** The files shown. The component never changes this list. */
  files: readonly FileUploadItem[];
  /** Called with the files that passed the client hints. Start the upload here. */
  onFilesAdded: (files: File[]) => void;
  /** Called with the files that failed `accept`, `maxSize` or `maxFiles`. Say why in `statusMessage`. */
  onFilesRejected?: (rejections: FileRejection[]) => void;
  onRemove: (id: string) => void;
  /** Announced politely, for example "2 files added". Change it when something happens. */
  statusMessage?: string;
  /** Allow several files and show the drop zone. Without it the field holds one file. */
  multiple?: boolean;
  /** Native `accept` syntax: ".pdf,.png" or "image/*". Also checked on drop. A hint, not security. */
  accept?: string;
  /** Largest file in bytes. A hint, not security. */
  maxSize?: number;
  /** Most files in the list. Default 1 when not `multiple`. A hint, not security. */
  maxFiles?: number;
  disabled?: boolean;
};

function matchesAccept(file: File, accept: string | undefined): boolean {
  if (!accept) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return accept
    .split(",")
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean)
    .some((token) =>
      token.startsWith(".")
        ? name.endsWith(token)
        : token.endsWith("/*")
          ? type.startsWith(token.slice(0, -1))
          : type === token,
    );
}

/**
 * A file picker with an optional drop zone and a list of files with their status. It does not upload
 * anything (ADR 0011): the consumer sends the files, keeps the list and reports each file's status.
 * Client checks (`accept`, `maxSize`, `maxFiles`) give fast feedback and are not security.
 */
export function FileUpload({
  label,
  description,
  buttonLabel,
  dropLabel,
  icon,
  removeLabel,
  files,
  onFilesAdded,
  onFilesRejected,
  onRemove,
  statusMessage,
  multiple = false,
  accept,
  maxSize,
  maxFiles,
  disabled = false,
  className,
  ...props
}: FileUploadProps) {
  const id = useId();
  const labelId = `${id}-label`;
  const descriptionId = `${id}-description`;
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const limit = maxFiles ?? (multiple ? Infinity : 1);
  const full = files.length >= limit;
  const hasDescription = description != null && description !== false;

  function receive(list: FileList | null) {
    if (list == null || disabled) return;
    const accepted: File[] = [];
    const rejected: FileRejection[] = [];
    let room = limit - files.length;
    for (const file of Array.from(list)) {
      if (!matchesAccept(file, accept)) rejected.push({ file, reason: "type" });
      else if (maxSize != null && file.size > maxSize) rejected.push({ file, reason: "size" });
      else if (room <= 0) rejected.push({ file, reason: "count" });
      else {
        accepted.push(file);
        room -= 1;
      }
    }
    if (accepted.length > 0) onFilesAdded(accepted);
    if (rejected.length > 0) onFilesRejected?.(rejected);
  }

  const dragProps = multiple
    ? {
        onDragEnter: (e: DragEvent) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        },
        onDragOver: (e: DragEvent) => {
          e.preventDefault();
          if (!disabled) setDragging(true);
        },
        onDragLeave: (e: DragEvent) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false);
        },
        onDrop: (e: DragEvent) => {
          e.preventDefault();
          setDragging(false);
          receive(e.dataTransfer.files);
        },
      }
    : {};

  const picker = (
    <>
      <input
        ref={inputRef}
        type="file"
        className="msh-visually-hidden"
        tabIndex={-1}
        aria-hidden="true"
        multiple={multiple}
        accept={accept}
        disabled={disabled}
        onChange={(e) => {
          receive(e.currentTarget.files);
          // Lets the same file be chosen again after it was removed.
          e.currentTarget.value = "";
        }}
      />
      <Button
        variant="secondary-outline"
        size="md"
        disabled={disabled || full}
        aria-describedby={hasDescription ? descriptionId : undefined}
        onClick={() => inputRef.current?.click()}
      >
        {buttonLabel}
      </Button>
    </>
  );

  return (
    <div
      {...props}
      className={cx("msh-upload", className)}
      data-multiple={multiple || undefined}
      data-disabled={disabled || undefined}
      data-dragging={dragging || undefined}
      role="group"
      aria-labelledby={labelId}
    >
      <div id={labelId} className="msh-upload__label">
        {label}
      </div>
      {multiple ? (
        <div className="msh-upload__zone" {...dragProps}>
          {icon != null && (
            <span className="msh-upload__icon" aria-hidden="true">
              {icon}
            </span>
          )}
          {dropLabel != null && <span className="msh-upload__lead">{dropLabel}</span>}
          {hasDescription && (
            <span id={descriptionId} className="msh-upload__description">
              {description}
            </span>
          )}
          {picker}
        </div>
      ) : (
        <>
          {hasDescription && (
            <span id={descriptionId} className="msh-upload__description">
              {description}
            </span>
          )}
          {!full && <div className="msh-upload__single">{picker}</div>}
        </>
      )}
      {files.length > 0 && (
        <ul className="msh-upload__list">
          {files.map((file) => {
            const errorId = `${id}-${file.id}-error`;
            const hasError = file.status === "error" && file.errorMessage != null;
            return (
              <li
                key={file.id}
                className="msh-upload__file"
                data-status={file.status}
                aria-describedby={hasError ? errorId : undefined}
              >
                <div className="msh-upload__file-row">
                  <span className="msh-upload__status" aria-hidden="true" />
                  <span className="msh-upload__name">
                    <bdi>{file.name}</bdi>
                    <span className="msh-visually-hidden">: {file.statusLabel}</span>
                  </span>
                  <Button
                    variant="transparent"
                    size="sm"
                    icon={<span className="msh-upload__remove-icon" />}
                    label={removeLabel(file.name)}
                    disabled={disabled}
                    onClick={() => onRemove(file.id)}
                  />
                </div>
                {file.status === "loading" && (
                  <ProgressBar
                    size="sm"
                    label={file.name}
                    labelHidden
                    value={file.progress}
                    valueText={file.progressText}
                  />
                )}
                {hasError && (
                  <div id={errorId} className="msh-upload__error">
                    {file.errorMessage}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <div className="msh-visually-hidden" role="status" aria-live="polite">
        {statusMessage}
      </div>
    </div>
  );
}
