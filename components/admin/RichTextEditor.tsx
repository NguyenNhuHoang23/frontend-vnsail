"use client";

import { useEffect, useRef } from "react";
import { useEditor, EditorContent, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import Underline from "@tiptap/extension-underline";
import TextAlign from "@tiptap/extension-text-align";
import {
  Bold,
  Heading1,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  Redo2,
  Underline as UnderlineIcon,
  Undo2,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Strikethrough,
} from "lucide-react";
import { getMediaUrl } from "@/lib/admin-api";
import { uploadNewsImages } from "@/lib/news-api";

async function dataUrlToFile(dataUrl: string, name: string) {
  const res = await fetch(dataUrl);
  const blob = await res.blob();
  const ext = blob.type.split("/")[1] || "png";
  return new File([blob], `${name}.${ext}`, { type: blob.type || "image/png" });
}

async function uploadAndResolve(files: File[]) {
  const urls = await uploadNewsImages(files);
  return urls.map((url) => getMediaUrl(url));
}

async function replaceBase64Images(html: string) {
  const matches = [
    ...html.matchAll(/<img[^>]+src=["'](data:image\/[^"']+)["'][^>]*>/gi),
  ];
  if (!matches.length) return html;

  let next = html;
  for (let i = 0; i < matches.length; i++) {
    const dataUrl = matches[i][1];
    try {
      const file = await dataUrlToFile(dataUrl, `paste-${Date.now()}-${i}`);
      const urls = await uploadAndResolve([file]);
      if (urls[0]) next = next.replace(dataUrl, urls[0]);
    } catch {
      // keep original data URL if upload fails
    }
  }
  return next;
}

type Props = {
  value: string;
  onChange: (html: string) => void;
  disabled?: boolean;
};

export function RichTextEditor({ value, onChange, disabled }: Props) {
  const editorRef = useRef<Editor | null>(null);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
      }),
      Underline,
      Image.configure({
        allowBase64: true,
        HTMLAttributes: { class: "news-img" },
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: { rel: "noopener noreferrer", target: "_blank" },
      }),
      Placeholder.configure({
        placeholder:
          "Paste from Word / Docs here. Bold, headings, lists and images are supported…",
      }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
    ],
    content: value || "",
    editable: !disabled,
    onCreate: ({ editor: ed }) => {
      editorRef.current = ed;
    },
    editorProps: {
      attributes: {
        class: "news-editor min-h-[360px] px-4 py-3 focus:outline-none",
      },
      handlePaste: (_view, event) => {
        const ed = editorRef.current;
        if (!ed) return false;

        const items = event.clipboardData?.items;
        const imageFiles: File[] = [];
        if (items) {
          for (const item of items) {
            if (item.type.startsWith("image/")) {
              const file = item.getAsFile();
              if (file) imageFiles.push(file);
            }
          }
        }

        if (imageFiles.length) {
          event.preventDefault();
          void (async () => {
            try {
              const urls = await uploadAndResolve(imageFiles);
              urls.forEach((url) => {
                ed.chain().focus().setImage({ src: url }).run();
              });
            } catch {
              // ignore
            }
          })();
          return true;
        }

        const html = event.clipboardData?.getData("text/html");
        if (html && /data:image\//i.test(html)) {
          event.preventDefault();
          void (async () => {
            const cleaned = await replaceBase64Images(html);
            ed.commands.insertContent(cleaned);
          })();
          return true;
        }

        return false;
      },
      handleDrop: (_view, event) => {
        const ed = editorRef.current;
        const files = event.dataTransfer?.files;
        if (!ed || !files?.length) return false;

        const imageFiles = Array.from(files).filter((f) =>
          f.type.startsWith("image/"),
        );
        if (!imageFiles.length) return false;

        event.preventDefault();
        void (async () => {
          try {
            const urls = await uploadAndResolve(imageFiles);
            urls.forEach((url) => {
              ed.chain().focus().setImage({ src: url }).run();
            });
          } catch {
            // ignore
          }
        })();
        return true;
      },
    },
    onUpdate: ({ editor: ed }) => {
      onChange(ed.getHTML());
    },
  });

  useEffect(() => {
    editorRef.current = editor;
  }, [editor]);

  useEffect(() => {
    if (!editor) return;
    const current = editor.getHTML();
    if ((value || "") !== current) {
      editor.commands.setContent(value || "", { emitUpdate: false });
    }
  }, [editor, value]);

  useEffect(() => {
    if (!editor) return;
    editor.setEditable(!disabled);
  }, [editor, disabled]);

  async function onPickImage(files: FileList | null) {
    if (!files?.length || !editor) return;
    try {
      const urls = await uploadAndResolve(Array.from(files));
      urls.forEach((url) => editor.chain().focus().setImage({ src: url }).run());
    } catch {
      // ignore
    }
  }

  function setLink() {
    if (!editor) return;
    const prev = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("Link URL", prev || "https://");
    if (url === null) return;
    if (!url.trim()) {
      editor.chain().focus().unsetLink().run();
      return;
    }
    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: url.trim() })
      .run();
  }

  if (!editor) {
    return (
      <div className="rounded-2xl border border-[var(--line)] bg-white px-4 py-10 text-sm text-muted">
        Loading editor…
      </div>
    );
  }

  const btn =
    "inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:bg-[#dff3f2] hover:text-accent disabled:opacity-40";
  const active = "bg-[#dff3f2] text-accent";

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--line)] bg-white">
      <div className="flex flex-wrap items-center gap-1 border-b border-[var(--line)] bg-[#f7fbfc] px-2 py-2">
        <button
          type="button"
          className={btn}
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().undo()}
        >
          <Undo2 className="h-4 w-4" />
        </button>
        <button
          type="button"
          className={btn}
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().redo()}
        >
          <Redo2 className="h-4 w-4" />
        </button>
        <span className="mx-1 h-5 w-px bg-[var(--line)]" />
        <button
          type="button"
          className={`${btn} ${editor.isActive("bold") ? active : ""}`}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <Bold className="h-4 w-4" />
        </button>
        <button
          type="button"
          className={`${btn} ${editor.isActive("italic") ? active : ""}`}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <Italic className="h-4 w-4" />
        </button>
        <button
          type="button"
          className={`${btn} ${editor.isActive("underline") ? active : ""}`}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
        >
          <UnderlineIcon className="h-4 w-4" />
        </button>
        <button
          type="button"
          className={`${btn} ${editor.isActive("strike") ? active : ""}`}
          onClick={() => editor.chain().focus().toggleStrike().run()}
        >
          <Strikethrough className="h-4 w-4" />
        </button>
        <span className="mx-1 h-5 w-px bg-[var(--line)]" />
        <button
          type="button"
          className={`${btn} ${editor.isActive("heading", { level: 1 }) ? active : ""}`}
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
        >
          <Heading1 className="h-4 w-4" />
        </button>
        <button
          type="button"
          className={`${btn} ${editor.isActive("heading", { level: 2 }) ? active : ""}`}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        >
          <Heading2 className="h-4 w-4" />
        </button>
        <button
          type="button"
          className={`${btn} ${editor.isActive("heading", { level: 3 }) ? active : ""}`}
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        >
          <Heading3 className="h-4 w-4" />
        </button>
        <span className="mx-1 h-5 w-px bg-[var(--line)]" />
        <button
          type="button"
          className={`${btn} ${editor.isActive("bulletList") ? active : ""}`}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          <List className="h-4 w-4" />
        </button>
        <button
          type="button"
          className={`${btn} ${editor.isActive("orderedList") ? active : ""}`}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          <ListOrdered className="h-4 w-4" />
        </button>
        <button
          type="button"
          className={`${btn} ${editor.isActive("blockquote") ? active : ""}`}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
        >
          <Quote className="h-4 w-4" />
        </button>
        <span className="mx-1 h-5 w-px bg-[var(--line)]" />
        <button
          type="button"
          className={`${btn} ${editor.isActive({ textAlign: "left" }) ? active : ""}`}
          onClick={() => editor.chain().focus().setTextAlign("left").run()}
        >
          <AlignLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          className={`${btn} ${editor.isActive({ textAlign: "center" }) ? active : ""}`}
          onClick={() => editor.chain().focus().setTextAlign("center").run()}
        >
          <AlignCenter className="h-4 w-4" />
        </button>
        <button
          type="button"
          className={`${btn} ${editor.isActive({ textAlign: "right" }) ? active : ""}`}
          onClick={() => editor.chain().focus().setTextAlign("right").run()}
        >
          <AlignRight className="h-4 w-4" />
        </button>
        <span className="mx-1 h-5 w-px bg-[var(--line)]" />
        <button
          type="button"
          className={`${btn} ${editor.isActive("link") ? active : ""}`}
          onClick={setLink}
        >
          <Link2 className="h-4 w-4" />
        </button>
        <label className={`${btn} cursor-pointer`}>
          <ImagePlus className="h-4 w-4" />
          <input
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => {
              void onPickImage(e.target.files);
              e.target.value = "";
            }}
          />
        </label>
      </div>
      <EditorContent editor={editor} />
      <p className="border-t border-[var(--line)] bg-[#fafcfd] px-4 py-2 text-xs text-muted">
        Tip: paste từ Word / Google Docs — chữ đậm, heading, list và ảnh clipboard
        sẽ được giữ; ảnh paste/drop được upload tự động.
      </p>
    </div>
  );
}
