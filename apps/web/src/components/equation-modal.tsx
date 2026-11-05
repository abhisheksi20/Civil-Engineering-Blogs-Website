"use client";

import { MATH_LATEX_MAX_LENGTH } from "@civblogs/shared";
import { useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { renderLatex } from "@/components/math-extension";
import { cn } from "@/lib/utils";

const EXAMPLE = {
  inline: "E = mc^2",
  block: "a^2 + b^2 = c^2",
};

export function EquationModal({
  block,
  onCancel,
  onInsert,
}: {
  block: boolean;
  onCancel: () => void;
  onInsert: (latex: string) => void;
}) {
  const titleId = useId();
  const hintId = useId();
  const fieldRef = useRef<HTMLTextAreaElement>(null);
  const onCancelRef = useRef(onCancel);
  onCancelRef.current = onCancel;
  const [latex, setLatex] = useState(block ? EXAMPLE.block : EXAMPLE.inline);

  useEffect(() => {
    fieldRef.current?.focus();
    fieldRef.current?.select();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") onCancelRef.current();
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const trimmed = latex.trim().slice(0, MATH_LATEX_MAX_LENGTH);
  const previewHtml = trimmed ? renderLatex(trimmed, block) : "";

  function insert() {
    if (!trimmed) return;
    onInsert(trimmed);
  }

  function trapTab(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Tab") return;
    const items = [...event.currentTarget.querySelectorAll<HTMLElement>("button, textarea")].filter(
      (el) => !el.hasAttribute("disabled"),
    );
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-end justify-center p-4 sm:items-center">
      <div className="absolute inset-0 bg-neutral-900/40" onClick={onCancel} />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={hintId}
        onKeyDown={trapTab}
        className="relative z-10 w-full max-w-lg rounded-2xl border border-neutral-200 bg-white p-5 shadow-elevate"
      >
        <h2 id={titleId} className="font-serif text-xl text-neutral-900">
          {block ? "Equation block" : "Inline equation"}
        </h2>
        <p id={hintId} className="mt-1 text-sm text-neutral-500">
          Write LaTeX. The preview updates as you type.
        </p>
        <label htmlFor="equation-latex" className="mt-4 block text-sm font-medium text-neutral-800">
          Formula
        </label>
        <textarea
          ref={fieldRef}
          id="equation-latex"
          value={latex}
          maxLength={MATH_LATEX_MAX_LENGTH}
          rows={block ? 4 : 2}
          spellCheck={false}
          onChange={(event) => setLatex(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
              event.preventDefault();
              insert();
            }
          }}
          className="mt-1 w-full resize-y rounded-xl border border-neutral-200 px-3 py-2 font-mono text-sm text-neutral-900"
        />
        <p className="mt-1 text-right text-xs text-neutral-500">
          {latex.length} / {MATH_LATEX_MAX_LENGTH}
        </p>
        <div className="mt-3 min-h-16 overflow-x-auto rounded-xl border border-neutral-200 bg-neutral-50 px-3 py-4 text-neutral-900">
          {previewHtml ? (
            <div dangerouslySetInnerHTML={{ __html: previewHtml }} />
          ) : (
            <p className="text-sm text-neutral-500">Preview appears when the formula has text.</p>
          )}
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full px-4 py-2 text-sm text-neutral-600 hover:bg-neutral-900 hover:text-white"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={insert}
            disabled={!trimmed}
            className={cn(
              "rounded-full bg-neutral-900 px-4 py-2 text-sm text-white",
              "hover:bg-neutral-800 hover:text-white",
              "disabled:cursor-not-allowed disabled:opacity-40",
            )}
          >
            Insert
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
