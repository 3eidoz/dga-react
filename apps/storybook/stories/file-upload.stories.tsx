import { FileUpload, type FileUploadItem } from "@mashrabiya-ui/components";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { t } from "./content";

const meta: Meta<typeof FileUpload> = {
  title: "Components/File Upload",
  component: FileUpload,
  parameters: {
    docs: {
      description: {
        component:
          'Maps to the Figma "File Upload" (single and multiple, drop zone, file rows with loading, uploaded and error). UI only (ADR 0011): it makes no network request. You keep the list of files and report each one\'s status; the component calls `onFilesAdded`, `onFilesRejected` and `onRemove`. A native file input is always present and a button opens it, so drag and drop is never the only way. `accept`, `maxSize` and `maxFiles` are client hints for fast feedback and are not security: the server must check the type by content, the size and the count, and scan for malware. File names are untrusted text and render as text only. Announcements come from `statusMessage`. Known deviations: the Figma dashed border pattern (10 on, 5 off) is not settable in CSS, so it uses the browser dash; the single layout has no drop zone, as in Figma; the upload icon is supplied by the consumer; the Single helper text uses the same grey as the other helpers instead of the stray #64748b; the error message is red 700 instead of #ce281c; disabled text is neutral 500 instead of #9da4ae (2.5:1) because it still carries information.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof FileUpload>;

const wrap = { display: "grid", gap: "2rem", maxInlineSize: "30rem" } as const;
const noop = () => undefined;

// Original placeholder glyph. The DGA icon set is not redistributed.
const UploadIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" focusable="false">
    <path d="M12 16V4m0 0-4 4m4-4 4 4M4 20h16" />
  </svg>
);

/** Demo only: files become "uploaded" at once. Real code starts an upload and updates the status later. */
function Demo({ locale, multiple }: { locale: string; multiple: boolean }) {
  const c = t(locale).upload;
  const [files, setFiles] = useState<FileUploadItem[]>([]);
  const [message, setMessage] = useState("");
  return (
    <FileUpload
      label={c.label}
      description={c.description}
      buttonLabel={multiple ? c.buttonMany : c.button}
      dropLabel={multiple ? c.drop : undefined}
      icon={multiple ? <UploadIcon /> : undefined}
      removeLabel={c.remove}
      multiple={multiple}
      accept=".pdf,.jpg,.jpeg,.png"
      maxSize={2 * 1024 * 1024}
      files={files}
      statusMessage={message}
      onFilesAdded={(added) => {
        setFiles((current) => [
          ...current,
          ...added.map((file, i) => ({
            id: `${Date.now()}-${i}-${file.name}`,
            name: file.name,
            status: "uploaded" as const,
            statusLabel: c.uploaded,
          })),
        ]);
        setMessage(c.added(added.length));
      }}
      onFilesRejected={() => setMessage(c.rejected)}
      onRemove={(id) => {
        setFiles((current) => current.filter((f) => f.id !== id));
        setMessage(c.removed);
      }}
    />
  );
}

export const Single: Story = {
  render: (_, { globals }) => (
    <div style={wrap}>
      <Demo locale={globals.locale} multiple={false} />
    </div>
  ),
};

export const Multiple: Story = {
  render: (_, { globals }) => (
    <div style={wrap}>
      <Demo locale={globals.locale} multiple />
    </div>
  ),
};

export const States: Story = {
  render: (_, { globals }) => {
    const c = t(globals.locale).upload;
    const files: FileUploadItem[] = [
      { id: "1", name: "national-id-front.pdf", status: "uploaded", statusLabel: c.uploaded },
      {
        id: "2",
        name: "national-id-back.png",
        status: "loading",
        statusLabel: c.uploading,
        progress: 40,
        progressText: c.progress,
      },
      { id: "3", name: "هوية-وطنية.jpg", status: "error", statusLabel: c.failed, errorMessage: c.failedText },
    ];
    const common = {
      label: c.label,
      description: c.description,
      removeLabel: c.remove,
      onFilesAdded: noop,
      onRemove: noop,
    };
    return (
      <div style={wrap}>
        <FileUpload
          {...common}
          buttonLabel={c.buttonMany}
          dropLabel={c.drop}
          icon={<UploadIcon />}
          multiple
          files={files}
        />
        <FileUpload
          {...common}
          buttonLabel={c.buttonMany}
          dropLabel={c.drop}
          icon={<UploadIcon />}
          multiple
          disabled
          files={[]}
        />
        <FileUpload {...common} buttonLabel={c.button} files={files.slice(0, 1)} />
      </div>
    );
  },
};
