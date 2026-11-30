"use client";

import type { Components } from "react-markdown";
import { useMemo, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Bold,
  Eye,
  Heading2,
  ImagePlus,
  Italic,
  List,
  ListOrdered,
  Strikethrough,
} from "lucide-react";
import { getMediaUrl } from "@/lib/admin-api";
import { uploadNewsImages } from "@/lib/news-api";

type Props = {
  value: string;
  onChange: (value: string) => void;
  label?: string;
};

function wrapSelection(
  value: string,
  start: number,
  end: number,
  before: string,
  after = before,
) {
  const selected = value.slice(start, end) || "text";
  const next = value.slice(0, start) + before + selected + after + value.slice(end);
  return {
    next,
    cursorStart: start + before.length,
    cursorEnd: start + before.length + selected.length,
  };
}

function prefixLines(value: string, start: number, end: number, prefix: string) {
  const lineStart = value.lastIndexOf("\n", start - 1) + 1;
  const lineEndRaw = value.indexOf("\n", end);
  const lineEnd = lineEndRaw === -1 ? value.length : lineEndRaw;
  const block = value.slice(lineStart, lineEnd);
  const nextBlock = block
    .split("\n")
    .map((line) => (line.startsWith(prefix) ? line : `${prefix}${line || ""}`))
    .join("\n");
  return {
    next: value.slice(0, lineStart) + nextBlock + value.slice(lineEnd),
    cursorStart: lineStart,
    cursorEnd: lineStart + nextBlock.length,
  };
}

export function MarkdownEditor({ value, onChange, label = "Content (Markdown)" }: Props) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const apply = (mutator: (value: string, start: number, end: number) => {
    next: string;
    cursorStart: number;
    cursorEnd: number;
  }) => {
    const el = textareaRef.current;
    const start = el?.selectionStart ?? value.length;
    const end = el?.selectionEnd ?? value.length;
    const result = mutator(value, start, end);
    onChange(result.next);
    requestAnimationFrame(() => {
      if (!el) return;
      el.focus();
      el.setSelectionRange(result.cursorStart, result.cursorEnd);
    });
  };

  const insertAtCursor = (text: string) => {
    const el = textareaRef.current;
    const start = el?.selectionStart ?? value.length;
    const end = el?.selectionEnd ?? value.length;
    const next = value.slice(0, start) + text + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      if (!el) return;
      const pos = start + text.length;
      el.focus();
      el.setSelectionRange(pos, pos);
    });
  };

  const onUploadImage = async (files: FileList | null) => {
    if (!files?.[0]) return;
    setUploading(true);
    setError("");
    try {
      const urls = await uploadNewsImages([files[0]]);
      if (urls[0]) {
        const src = getMediaUrl(urls[0]);
        insertAtCursor(`\n\n![image](${src})\n\n`);
        setTab("write");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Image upload failed");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const markdownComponents = useMemo<Components>(
    () => ({
      img: ({ src, alt }) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={typeof src === "string" ? src : ""}
          alt={alt || ""}
          className="my-3 max-h-80 w-full rounded-xl object-cover"
        />
      ),
      a: ({ href, children }) => (
        <a href={href} className="text-accent underline" target="_blank" rel="noreferrer">
          {children}
        </a>
      ),
    }),
    [],
  );

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-brand-deep">{label}</p>
        <div className="flex rounded-full border border-[var(--line)] bg-white p-0.5 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setTab("write")}
            className={`rounded-full px-3 py-1.5 ${
              tab === "write" ? "bg-[#dff3f2] text-accent" : "text-muted"
            }`}
          >
            Write
          </button>
          <button
            type="button"
            onClick={() => setTab("preview")}
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 ${
              tab === "preview" ? "bg-[#dff3f2] text-accent" : "text-muted"
            }`}
          >
            <Eye className="h-3.5 w-3.5" /> Preview
          </button>
        </div>
      </div>

      {tab === "write" && (
        <>
          <div className="flex flex-wrap gap-1 rounded-xl border border-[var(--line)] bg-[#f7fbfc] p-2">
            <button
              type="button"
              title="Bold"
              className="rounded-lg border border-transparent p-2 hover:border-[var(--line)] hover:bg-white"
              onClick={() =>
                apply((v, s, e) => wrapSelection(v, s, e, "**"))
              }
            >
              <Bold className="h-4 w-4" />
            </button>
            <button
              type="button"
              title="Italic"
              className="rounded-lg border border-transparent p-2 hover:border-[var(--line)] hover:bg-white"
              onClick={() => apply((v, s, e) => wrapSelection(v, s, e, "*"))}
            >
              <Italic className="h-4 w-4" />
            </button>
            <button
              type="button"
              title="Strikethrough"
              className="rounded-lg border border-transparent p-2 hover:border-[var(--line)] hover:bg-white"
              onClick={() => apply((v, s, e) => wrapSelection(v, s, e, "~~"))}
            >
              <Strikethrough className="h-4 w-4" />
            </button>
            <button
              type="button"
              title="Heading"
              className="rounded-lg border border-transparent p-2 hover:border-[var(--line)] hover:bg-white"
              onClick={() => apply((v, s, e) => prefixLines(v, s, e, "## "))}
            >
              <Heading2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              title="Bullet list"
              className="rounded-lg border border-transparent p-2 hover:border-[var(--line)] hover:bg-white"
              onClick={() => apply((v, s, e) => prefixLines(v, s, e, "- "))}
            >
              <List className="h-4 w-4" />
            </button>
            <button
              type="button"
              title="Numbered list"
              className="rounded-lg border border-transparent p-2 hover:border-[var(--line)] hover:bg-white"
              onClick={() => apply((v, s, e) => prefixLines(v, s, e, "1. "))}
            >
              <ListOrdered className="h-4 w-4" />
            </button>
            <button
              type="button"
              title="Insert image"
              disabled={uploading}
              className="inline-flex items-center gap-1 rounded-lg border border-transparent px-2 py-1.5 text-xs font-semibold hover:border-[var(--line)] hover:bg-white disabled:opacity-60"
              onClick={() => fileRef.current?.click()}
            >
              <ImagePlus className="h-4 w-4" />
              {uploading ? "Uploading…" : "Image"}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              className="hidden"
              onChange={(e) => void onUploadImage(e.target.files)}
            />
          </div>

          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            rows={16}
            placeholder={`Write markdown here...\n\n**Bold**  ~~Strike~~\n- Bullet list\n1. Numbered list\n\n![caption](image-url)`}
            className="w-full rounded-xl border border-[var(--line)] bg-white px-3 py-3 font-mono text-sm outline-none focus:border-accent"
          />
        </>
      )}

      {tab === "preview" && (
        <div className="prose prose-sm max-w-none rounded-xl border border-[var(--line)] bg-white px-4 py-4 text-brand-deep [&_h1]:text-2xl [&_h2]:mt-4 [&_h2]:text-xl [&_h3]:mt-3 [&_li]:my-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-2 [&_strong]:font-bold [&_ul]:list-disc [&_ul]:pl-5 [&_del]:text-muted">
          {value.trim() ? (
            <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
              {value}
            </ReactMarkdown>
          ) : (
            <p className="text-sm text-muted">Nothing to preview yet.</p>
          )}
        </div>
      )}

      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
          {error}
        </p>
      )}
      <p className="text-xs text-muted">
        Supports Markdown: **bold**, *italic*, ~~strikethrough~~, lists, headings, and images.
      </p>
    </div>
  );
}
