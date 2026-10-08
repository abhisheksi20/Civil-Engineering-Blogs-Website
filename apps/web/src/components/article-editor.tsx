"use client";

import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import type { TipTapDoc } from "@civblogs/shared";
import { isSafeHref } from "@civblogs/shared";
import {
  Bold,
  Heading2,
  Heading3,
  ImageIcon,
  Italic,
  Link2,
  List,
  ListOrdered,
  Loader2,
  Minus,
  Quote,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { uploadImageToCloudinary } from "@/lib/upload-image";
import { cn } from "@/lib/utils";

type Props = {
  value?: TipTapDoc;
  onChange?: (doc: TipTapDoc, wordCount: number) => void;
  editable?: boolean;
  onError?: (message: string) => void;
};

export function countWords(doc: TipTapDoc): number {
  const parts: string[] = [];
  function walk(node: unknown) {
    if (!node || typeof node !== "object") return;
    const n = node as { text?: string; content?: unknown[] };
    if (typeof n.text === "string") parts.push(n.text);
    if (Array.isArray(n.content)) n.content.forEach(walk);
  }
  walk(doc);
  const text = parts.join(" ").trim();
  return text ? text.split(/\s+/).length : 0;
}

export function isEmptyTipTapDoc(doc: TipTapDoc): boolean {
  return countWords(doc) === 0;
}

function ToolbarButton({
  label,
  active,
  disabled,
  loading,
  onClick,
  onMouseDown,
  children,
}: {
  label: string;
  active?: boolean;
  disabled?: boolean;
  loading?: boolean;
  onClick: () => void;
  onMouseDown?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      aria-busy={loading || undefined}
      disabled={disabled || loading}
      onMouseDown={onMouseDown}
      onClick={onClick}
      className={cn(
        "inline-flex h-8 w-8 items-center justify-center rounded-md text-sm transition-colors",
        "disabled:cursor-not-allowed disabled:opacity-40",
        active
          ? "bg-neutral-900 text-white hover:bg-neutral-800 hover:text-white"
          : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900",
      )}
    >
      {children}
    </button>
  );
}

function EditorToolbar({
  editor,
  onError,
}: {
  editor: Editor;
  onError?: (message: string) => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  /** Cursor position before file picker / async upload (selection is lost otherwise). */
  const insertImageAtRef = useRef<number | null>(null);
  const [uploading, setUploading] = useState(false);
  const [, setTick] = useState(0);

  function captureInsertPosition() {
    insertImageAtRef.current = editor.state.selection.from;
  }

  function openImagePicker() {
    captureInsertPosition();
    fileInputRef.current?.click();
  }

  useEffect(() => {
    const refresh = () => setTick((t) => t + 1);
    editor.on("selectionUpdate", refresh);
    editor.on("transaction", refresh);
    return () => {
      editor.off("selectionUpdate", refresh);
      editor.off("transaction", refresh);
    };
  }, [editor]);

  function setLink() {
    const previous = editor.getAttributes("link").href as string | undefined;
    const url = window.prompt("Link URL", previous ?? "https://");
    if (url === null) return;
    const trimmed = url.trim();
    if (!trimmed) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    if (!isSafeHref(trimmed)) {
      onError?.("Only http(s) and mailto links are allowed.");
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: trimmed }).run();
  }

  async function onPickImage(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      onError?.("Please choose an image file.");
      return;
    }
    setUploading(true);
    const toastId = toast.loading("Preparing upload…", {
      description: file.name,
    });
    try {
      const src = await uploadImageToCloudinary(file, (update) => {
        toast.loading(update.message, {
          id: toastId,
          description: file.name,
        });
      });
      const pos = insertImageAtRef.current ?? editor.state.selection.from;
      insertImageAtRef.current = null;

      editor
        .chain()
        .focus()
        .insertContentAt(pos, {
          type: "image",
          attrs: { src, alt: file.name },
        })
        .run();

      toast.success("Image added", {
        id: toastId,
        description: "Placed at your cursor in the article.",
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Image upload failed";
      toast.error(message, { id: toastId, description: file.name });
      onError?.(message);
    } finally {
      setUploading(false);
      insertImageAtRef.current = null;
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  return (
    <div
      className={cn(
        "sticky top-[57px] z-30 flex flex-wrap items-center gap-0.5",
        "border-b border-neutral-200 bg-white/95 px-2 py-1.5 backdrop-blur",
      )}
    >
      <ToolbarButton
        label="Bold"
        active={editor.isActive("bold")}
        onClick={() => editor.chain().focus().toggleBold().run()}
      >
        <Bold className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        label="Italic"
        active={editor.isActive("italic")}
        onClick={() => editor.chain().focus().toggleItalic().run()}
      >
        <Italic className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        label="Heading 2"
        active={editor.isActive("heading", { level: 2 })}
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
      >
        <Heading2 className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        label="Heading 3"
        active={editor.isActive("heading", { level: 3 })}
        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
      >
        <Heading3 className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        label="Bullet list"
        active={editor.isActive("bulletList")}
        onClick={() => editor.chain().focus().toggleBulletList().run()}
      >
        <List className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        label="Numbered list"
        active={editor.isActive("orderedList")}
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
      >
        <ListOrdered className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        label="Quote"
        active={editor.isActive("blockquote")}
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
      >
        <Quote className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        label="Divider"
        onClick={() => editor.chain().focus().setHorizontalRule().run()}
      >
        <Minus className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        label="Link"
        active={editor.isActive("link")}
        onClick={setLink}
      >
        <Link2 className="h-4 w-4" />
      </ToolbarButton>
      <ToolbarButton
        label="Image"
        loading={uploading}
        onMouseDown={(e) => {
          e.preventDefault();
          captureInsertPosition();
        }}
        onClick={openImagePicker}
      >
        {uploading ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
        ) : (
          <ImageIcon className="h-4 w-4" />
        )}
      </ToolbarButton>
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => onPickImage(e.target.files?.[0])}
      />
    </div>
  );
}

export function ArticleEditor({ value, onChange, editable = true, onError }: Props) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
      }),
      Link.configure({
        openOnClick: false,
        validate: (href) => isSafeHref(href),
        HTMLAttributes: {
          class: "tiptap-link",
          rel: "noopener noreferrer nofollow",
          target: "_blank",
        },
      }),
      Image.configure({
        allowBase64: false,
        HTMLAttributes: { class: "tiptap-image" },
      }),
      Placeholder.configure({
        placeholder: "Tell your story…",
      }),
    ],
    content: value ?? { type: "doc", content: [{ type: "paragraph" }] },
    editable,
    immediatelyRender: false,
    onUpdate: ({ editor: ed }) => {
      const json = ed.getJSON() as TipTapDoc;
      onChange?.(json, countWords(json));
    },
  });

  useEffect(() => {
    if (!editor) return;
    editor.setEditable(editable);
  }, [editor, editable]);

  if (!editor) return null;

  if (!editable) {
    return (
      <EditorContent editor={editor} className="prose-article tiptap tiptap-readonly" />
    );
  }

  return (
    <div className="border-y border-neutral-200 bg-white">
      <EditorToolbar editor={editor} onError={onError} />
      <EditorContent
        editor={editor}
        className="prose-article tiptap tiptap-writable px-1 py-4 sm:px-0"
      />
    </div>
  );
}

export function TipTapRenderer({ content }: { content: TipTapDoc }) {
  return <ArticleEditor value={content} editable={false} />;
}
